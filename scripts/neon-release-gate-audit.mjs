/**
 * Neon release-gate audit (Preview).
 *
 * Inspects DB connectivity + seed counts (no secrets), verifies admin
 * bootstrap/repeat-seed safety, admin API 401s, and keyword CSV import.
 * Creates a uniquely tagged unpublished QA draft then deletes it.
 * Stops before rights-review/publish unless an owner-cleared asset is supplied.
 *
 * Usage: node scripts/neon-release-gate-audit.mjs [previewBaseUrl]
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { PrismaClient } from "@prisma/client";

const require = createRequire(import.meta.url);
const bcrypt = require("bcryptjs");

function loadEnvFile(path) {
  const out = {};
  try {
    for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
      const t = line.trim();
      if (!t || t.startsWith("#") || !t.includes("=")) continue;
      const i = t.indexOf("=");
      const k = t.slice(0, i).trim();
      let v = t.slice(i + 1).trim();
      if (
        (v.startsWith('"') && v.endsWith('"')) ||
        (v.startsWith("'") && v.endsWith("'"))
      ) {
        v = v.slice(1, -1);
      }
      out[k] = v;
    }
  } catch {
    /* optional */
  }
  return out;
}

/** Mirror of prisma/admin-bootstrap ensureAdminUser — never overwrite hash/role. */
async function ensureAdminUser(env, deps) {
  const email = env.ADMIN_EMAIL?.trim()?.toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("ADMIN_EMAIL required");
  }
  const existing = await deps.findByEmail(email);
  if (existing) {
    return { created: false, email: existing.email, id: existing.id };
  }
  const password = env.ADMIN_PASSWORD;
  if (!password || password.trim().length < 12) {
    throw new Error("ADMIN_PASSWORD required for create");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const created = await deps.createAdmin({
    email,
    passwordHash,
    name: "Site Admin",
    role: "ADMIN",
  });
  return { created: true, email: created.email, id: created.id };
}

const fileEnv = {
  ...loadEnvFile(resolve(process.cwd(), ".env")),
  ...loadEnvFile(resolve(process.cwd(), ".env.local")),
};
const email = process.env.ADMIN_EMAIL || fileEnv.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD || fileEnv.ADMIN_PASSWORD;
const base =
  process.argv[2] ||
  process.env.JOURNEY_BASE_URL ||
  process.env.PLAYWRIGHT_BASE_URL ||
  "http://127.0.0.1:3000";

const evidence = {
  at: new Date().toISOString(),
  base,
  secretsLogged: false,
  publishAttempted: false,
  steps: [],
  blockers: [],
};

function step(name, data) {
  evidence.steps.push({ name, ...data });
  console.log(`OK ${name}`, JSON.stringify(data));
}

function fail(name, status, json) {
  console.error(
    `FAIL ${name}`,
    status,
    typeof json === "object" ? JSON.stringify(json)?.slice(0, 400) : json,
  );
  writeEvidence({ failedAt: name, status, error: json });
  process.exit(2);
}

function writeEvidence(extra = {}) {
  const outDir = process.env.JOURNEY_EVIDENCE_DIR || "/tmp";
  mkdirSync(outDir, { recursive: true });
  const path = `${outDir}/neon-release-gate-audit.json`;
  writeFileSync(path, JSON.stringify({ ...evidence, ...extra }, null, 2) + "\n");
  console.log("EVIDENCE", path);
}

const jar = new Map();
function storeCookies(res) {
  const raw = res.headers.getSetCookie?.() || [];
  for (const c of raw) {
    const [pair] = c.split(";");
    const eq = pair.indexOf("=");
    if (eq > 0) jar.set(pair.slice(0, eq), pair.slice(eq + 1));
  }
}
function cookieHeader() {
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}

async function api(method, path, body) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      "content-type": "application/json",
      cookie: cookieHeader(),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "manual",
  });
  storeCookies(res);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text.slice(0, 200) };
  }
  return { status: res.status, json };
}

async function sweepStaleQa(prisma) {
  // Best-effort cleanup of prior aborted QA Gate rows (exact label/slug prefixes only).
  const staleVideos = await prisma.video.findMany({
    where: {
      OR: [
        { slug: { startsWith: "keyword-draft-qa-gate-draft-" } },
        { title: { startsWith: "QA Gate Draft " } },
      ],
    },
    select: { id: true, slug: true },
    take: 20,
  });
  for (const v of staleVideos) {
    await prisma.videoKeyword.deleteMany({ where: { videoId: v.id } }).catch(() => {});
    await prisma.publishQueueItem.deleteMany({ where: { videoId: v.id } }).catch(() => {});
    await prisma.video.delete({ where: { id: v.id } }).catch(() => null);
  }
  const staleKeywords = await prisma.keyword.deleteMany({
    where: {
      OR: [
        { label: { startsWith: "QA Gate CSV " } },
        { label: { startsWith: "QA Gate Draft " } },
      ],
    },
  });
  step("sweep-stale-qa", {
    videosRemoved: staleVideos.length,
    keywordsRemoved: staleKeywords.count,
    videoIds: staleVideos.map((v) => v.id),
  });
}

async function inspectDb(prisma) {
  if (!process.env.DATABASE_URL?.trim()) {
    fail("db-configured", 0, { configured: false });
  }
  await prisma.$queryRaw`SELECT 1 AS ok`;
  await sweepStaleQa(prisma);

  const [
    users,
    admins,
    categories,
    keywords,
    videos,
    publishedDemo,
    publishedNonDemo,
    indexableNonDemo,
    sources,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.category.count(),
    prisma.keyword.count(),
    prisma.video.count(),
    prisma.video.count({ where: { publishStatus: "PUBLISHED", isDemo: true } }),
    prisma.video.count({ where: { publishStatus: "PUBLISHED", isDemo: false } }),
    prisma.video.count({
      where: {
        publishStatus: "PUBLISHED",
        isDemo: false,
        moderationStatus: "APPROVED",
        NOT: [
          { streamUrl: { startsWith: "/media/demo/" } },
          { thumbnailUrl: { startsWith: "/media/demo/" } },
          { posterUrl: { startsWith: "/media/demo/" } },
        ],
      },
    }),
    prisma.source.count(),
  ]);

  step("db-connectivity", {
    configured: true,
    queryOk: true,
    neonEnvKeysPresent: {
      DATABASE_URL: Boolean(process.env.DATABASE_URL),
      POSTGRES_PRISMA_URL: Boolean(process.env.POSTGRES_PRISMA_URL),
      NEON_PROJECT_ID: Boolean(process.env.NEON_PROJECT_ID),
    },
  });

  step("schema-seed-counts", {
    users,
    admins,
    categories,
    keywords,
    videos,
    publishedDemo,
    publishedNonDemo,
    indexableNonDemo,
    sources,
  });

  if (indexableNonDemo === 0) {
    evidence.blockers.push({
      code: "NO_INDEXABLE_NON_DEMO",
      need: "Owner-supplied non-demo media with verifiable rights/consent/age documentation.",
    });
  }
}

async function verifyRepeatSeed(prisma) {
  const adminEmail = email?.trim()?.toLowerCase();
  if (!adminEmail) fail("repeat-seed", 0, { error: "ADMIN_EMAIL missing" });

  const before = await prisma.user.findUnique({
    where: { email: adminEmail },
    select: { id: true, passwordHash: true, role: true },
  });
  if (!before) {
    fail("repeat-seed", 0, { error: "Admin user missing on Preview DB" });
  }

  const deps = {
    findByEmail: (e) =>
      prisma.user.findUnique({
        where: { email: e },
        select: { id: true, email: true, passwordHash: true, role: true },
      }),
    createAdmin: (input) =>
      prisma.user.create({
        data: input,
        select: { id: true, email: true, passwordHash: true, role: true },
      }),
  };

  const first = await ensureAdminUser(
    { ADMIN_EMAIL: email, ADMIN_PASSWORD: password },
    deps,
  );
  const second = await ensureAdminUser(
    { ADMIN_EMAIL: email, ADMIN_PASSWORD: "ThisShouldNeverOverwrite!!" },
    deps,
  );
  const after = await prisma.user.findUnique({
    where: { email: adminEmail },
    select: { id: true, passwordHash: true, role: true },
  });

  const hashUnchanged = before.passwordHash === after?.passwordHash;
  const roleUnchanged = before.role === after?.role;
  step("admin-bootstrap-repeat-seed", {
    firstCreated: first.created,
    secondCreated: second.created,
    hashUnchanged,
    roleUnchanged,
    adminIdPrefix: before.id.slice(0, 8),
  });
  if (!hashUnchanged || !roleUnchanged || second.created) {
    fail("admin-bootstrap-repeat-seed", 0, {
      hashUnchanged,
      roleUnchanged,
      secondCreated: second.created,
    });
  }
}

async function verifyHttpApis(prisma) {
  if (!email || !password) {
    fail("login-precheck", 0, { error: "ADMIN_EMAIL/ADMIN_PASSWORD missing" });
  }

  const unauth = await api("POST", "/api/admin/keywords", {
    action: "create",
    label: "should-reject",
  });
  step("admin-api-unauth", {
    status: unauth.status,
    rejected: unauth.status === 401,
  });
  if (unauth.status !== 401) fail("admin-api-unauth", unauth.status, unauth.json);

  const login = await api("POST", "/api/auth/login", { email, password });
  if (login.status !== 200 || !login.json?.ok) {
    fail("login", login.status, { ok: false, note: "credentials rejected; values not logged" });
  }
  step("login", { status: login.status, cookieCount: jar.size });

  const badCsv = await api("POST", "/api/admin/keywords", {
    action: "import",
    csv: "",
    enrich: false,
  });
  step("keyword-csv-empty-rejected", {
    status: badCsv.status,
    rejected: badCsv.status === 400,
  });
  if (badCsv.status !== 400) fail("keyword-csv-empty-rejected", badCsv.status, badCsv.json);

  const stamp = Date.now().toString(36);
  const csvLabel = `QA Gate CSV ${stamp}`;
  const goodCsv = await api("POST", "/api/admin/keywords", {
    action: "import",
    csv: `label,country\n${csvLabel},us\n`,
    enrich: false,
  });
  if (goodCsv.status !== 200 || !goodCsv.json?.ok) {
    fail("keyword-csv-import", goodCsv.status, goodCsv.json);
  }
  const persisted = await prisma.keyword.findFirst({
    where: { label: csvLabel },
    select: { id: true, label: true, source: true, countryCode: true },
  });
  step("keyword-csv-import", {
    status: goodCsv.status,
    imported: goodCsv.json.imported,
    persisted: Boolean(persisted?.id),
    keywordId: persisted?.id || null,
    source: persisted?.source || null,
  });
  if (!persisted?.id) fail("keyword-csv-import-persist", 0, { label: csvLabel });

  const draftLabel = `QA Gate Draft ${stamp}`;
  const createKw = await api("POST", "/api/admin/keywords", {
    action: "create",
    label: draftLabel,
    countryCode: "us",
    enrich: false,
  });
  if (createKw.status !== 200 || !createKw.json?.keyword?.id) {
    fail("create-keyword", createKw.status, createKw.json);
  }
  const keywordId = createKw.json.keyword.id;
  step("create-keyword", {
    status: createKw.status,
    keywordId,
    reviewStatus: createKw.json.keyword.reviewStatus,
  });

  if (createKw.json.keyword.reviewStatus !== "APPROVED") {
    const approve = await api("POST", "/api/admin/keywords", {
      action: "patch",
      id: keywordId,
      reviewStatus: "APPROVED",
      notes: "QA keyword approval for unpublished draft persistence only",
    });
    if (approve.status !== 200) fail("approve-keyword", approve.status, approve.json);
    step("approve-keyword", { status: approve.status });
  }

  const draft = await api("POST", "/api/admin/keywords", {
    action: "create-draft",
    id: keywordId,
  });
  if (draft.status !== 200 || !draft.json?.draft?.id) {
    fail("create-draft", draft.status, draft.json);
  }
  const videoId = draft.json.draft.id;
  const slug = draft.json.draft.slug;
  step("create-draft-unpublished", {
    status: draft.status,
    videoId,
    slug,
    created: draft.json.created,
  });

  const editorial = await prisma.category.findUnique({
    where: { slug: "editorial" },
    select: { id: true },
  });
  if (!editorial?.id) {
    await cleanupQa(prisma, { videoId, keywordId, csvKeywordId: persisted.id });
    fail("edit-draft-metadata", 0, { error: "editorial category missing" });
  }

  // Media + category fields are required by the editor schema. Attach labeled
  // demo fixture paths for draft persistence only — never rights-cleared.
  const patch = await api("PATCH", `/api/admin/video/${videoId}`, {
    title: draftLabel,
    description:
      "Unpublished QA draft for Neon release-gate audit. No rights/consent claims. Not for publish.",
    seoTitle: `QA gate draft ${stamp}`.slice(0, 70),
    seoDescription: "Unpublished QA draft only.",
    categoryId: editorial.id,
    thumbnailUrl: "/media/demo/amber-room.svg",
    posterUrl: "/media/demo/amber-room.svg",
    streamUrl: "/media/demo/clips/amber-room.mp4",
  });
  if (patch.status !== 200 || !patch.json?.ok) {
    await cleanupQa(prisma, { videoId, keywordId, csvKeywordId: persisted.id });
    fail("edit-draft-metadata", patch.status, patch.json);
  }
  step("edit-draft-metadata", {
    status: patch.status,
    moderationStatus: patch.json.video?.moderationStatus,
    mediaNote: "demo fixture paths for draft schema only; not rights-cleared",
  });

  const allowPublish =
    process.env.GATE_ALLOW_PUBLISH === "1" &&
    Boolean(process.env.GATE_CLEARED_STREAM_URL?.trim());

  if (!allowPublish) {
    evidence.blockers.push({
      code: "NO_OWNER_CLEARED_ASSET",
      stoppedBefore: "rights-review/publish",
      need: [
        "Owner-supplied non-explicit test media URL (HTTPS) with verifiable rights packet",
        "Documented performer/model consent and age attestation for that exact asset",
        "Explicit authorization to attach the asset to a reversible Preview QA record",
      ],
      note: "Seed /media/demo fixtures and synthetic consent flags are not legal clearance.",
    });
    step("stop-before-publish", {
      publishAttempted: false,
      reason: "No owner-cleared asset/evidence available",
    });
  } else {
    evidence.publishAttempted = true;
    await cleanupQa(prisma, { videoId, keywordId, csvKeywordId: persisted.id });
    fail("publish-gate", 0, {
      error:
        "GATE flags set but automated publish still requires human-attached rights evidence path.",
    });
  }

  await cleanupQa(prisma, { videoId, keywordId, csvKeywordId: persisted.id });
}

async function cleanupQa(prisma, { videoId, keywordId, csvKeywordId }) {
  if (videoId) {
    await prisma.videoKeyword.deleteMany({ where: { videoId } }).catch(() => {});
    await prisma.videoCategory.deleteMany({ where: { videoId } }).catch(() => {});
    await prisma.publishQueueItem.deleteMany({ where: { videoId } }).catch(() => {});
    await prisma.video.delete({ where: { id: videoId } }).catch(() => null);
  }
  if (keywordId) {
    await prisma.keyword.delete({ where: { id: keywordId } }).catch(() => null);
  }
  if (csvKeywordId) {
    await prisma.keyword.delete({ where: { id: csvKeywordId } }).catch(() => null);
  }
  const gone = videoId
    ? await prisma.video.findUnique({ where: { id: videoId } })
    : null;
  step("cleanup-qa-records", {
    videoDeleted: videoId ? !gone : true,
    videoId: videoId || null,
    keywordId: keywordId || null,
    csvKeywordId: csvKeywordId || null,
  });
}

async function main() {
  const prisma = new PrismaClient();
  try {
    await inspectDb(prisma);
    await verifyRepeatSeed(prisma);
    await verifyHttpApis(prisma);

    const robotsTxt = await (await fetch(`${base}/robots.txt`)).text();
    step("robots-preview", {
      disallowAll: /Disallow:\s*\//.test(robotsTxt),
      snippet: robotsTxt.replace(/\s+/g, " ").trim().slice(0, 80),
    });

    writeEvidence({
      result: evidence.blockers.length ? "STOPPED_BEFORE_PUBLISH" : "PASS",
      blockerCount: evidence.blockers.length,
    });
    console.log(
      evidence.blockers.length ? "STOPPED_BEFORE_PUBLISH" : "PASS",
      JSON.stringify(evidence.blockers),
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("FAIL unexpected", err instanceof Error ? err.message : err);
  process.exit(99);
});
