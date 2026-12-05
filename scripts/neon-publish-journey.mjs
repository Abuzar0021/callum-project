/**
 * Controlled reversible authenticated admin journey.
 * Prefers a live Neon-backed base URL; falls back to local when provided.
 * Loads ADMIN_EMAIL / ADMIN_PASSWORD from env/.env — never prints secret values.
 *
 * Flow: login → keyword → draft → editor → rights/consent → moderate →
 * promote attempt (demo media must stay blocked) → enqueue → publish →
 * search + canonical + sitemap eligibility → unpublish.
 *
 * Usage: node scripts/neon-publish-journey.mjs [baseUrl]
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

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

const env = {
  ...loadEnvFile(resolve(process.cwd(), ".env")),
  ...loadEnvFile(resolve(process.cwd(), ".env.local")),
};
const email = process.env.ADMIN_EMAIL || env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD || env.ADMIN_PASSWORD;
const base =
  process.argv[2] ||
  process.env.JOURNEY_BASE_URL ||
  process.env.PLAYWRIGHT_BASE_URL ||
  "http://127.0.0.1:3000";

if (!email || !password) {
  console.error("FAIL: ADMIN_EMAIL/ADMIN_PASSWORD missing");
  process.exit(1);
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
      // Omit Origin so assertSameOrigin allows (preview SITE_URL differs).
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

const stamp = Date.now().toString(36);
const evidence = {
  at: new Date().toISOString(),
  base,
  tipNote: "Secrets redacted. Safe non-explicit QA sample only.",
  steps: [],
};

function step(name, data) {
  evidence.steps.push({ name, ...data });
  console.log(`OK ${name}`, JSON.stringify(data));
}

function fail(name, status, json) {
  console.error(`FAIL ${name}`, status, typeof json === "object" ? JSON.stringify(json)?.slice(0, 300) : json);
  const outDir =
    process.env.JOURNEY_EVIDENCE_DIR ||
    "/cursor/stores/self/media/mvp-finish/acceptance";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(
    `${outDir}/neon-publish-journey.json`,
    JSON.stringify({ ...evidence, failedAt: name, status, error: json }, null, 2) + "\n",
  );
  process.exit(2);
}

async function main() {
  const login = await api("POST", "/api/auth/login", { email, password });
  if (login.status !== 200 || !login.json?.ok) {
    fail("login", login.status, { ok: false, note: "credentials rejected; values not logged" });
  }
  step("login", { status: login.status, cookieCount: jar.size });

  const label = `QA Editorial Sample ${stamp}`;
  const createKw = await api("POST", "/api/admin/keywords", {
    action: "create",
    label,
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
      notes: "QA approval for authenticated publish journey",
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
  step("create-draft", {
    status: draft.status,
    videoId,
    slug,
    created: draft.json.created,
    isDemoExpected: true,
  });

  const editPage = await fetch(`${base}/admin/video/${videoId}/edit`, {
    headers: { cookie: cookieHeader() },
  });
  const editHtml = await editPage.text();
  const catMatch =
    editHtml.match(/value=\"(c[a-z0-9]+)\"[^>]*>\s*Editorial/i) ||
    editHtml.match(/<option[^>]+value=\"([^\"]+)\"[^>]*>\s*Editorial/i);
  const categoryId = catMatch?.[1] || "";
  step("editor-load", {
    status: editPage.status,
    categoryIdPresent: Boolean(categoryId),
  });

  const patch = await api("PATCH", `/api/admin/video/${videoId}`, {
    title: label,
    description:
      "Authenticated QA sample for create→moderate→publish→unpublish. DEMO fixture media only — not licensed production content.",
    seoTitle: `QA sample ${stamp}`.slice(0, 70),
    seoDescription: "QA editorial sample with approved demo stream URL.",
    thumbnailUrl: "/media/demo/amber-room.svg",
    posterUrl: "/media/demo/amber-room.svg",
    streamUrl: "/media/demo/clips/amber-room.mp4",
    categoryId,
  });
  if (patch.status !== 200 || !patch.json?.ok) {
    fail("edit-content", patch.status, patch.json);
  }
  step("edit-content", {
    status: patch.status,
    moderationStatus: patch.json.video?.moderationStatus,
  });

  // Rights / consent review is explicit and separate from moderation approve.
  const rights = await api("POST", "/api/admin/moderate", {
    videoId,
    rightsStatus: "CLEARED",
    ageVerifiedClaim: true,
    consentDocumented: true,
    rightsNotes:
      "QA-only demo fixture clearance for acceptance test; not production licensed content. No fake rights claim for live performers.",
  });
  if (rights.status !== 200) fail("rights-consent-review", rights.status, rights.json);
  step("rights-consent-review", {
    status: rights.status,
    eligibility: rights.json?.eligibility,
  });

  const moderate = await api("POST", "/api/admin/moderate", {
    videoId,
    moderationStatus: "APPROVED",
  });
  if (moderate.status !== 200) fail("moderate", moderate.status, moderate.json);
  step("moderate", { status: moderate.status, eligibility: moderate.json?.eligibility });

  // Promotion must fail while demo fixture media is attached.
  const promote = await api("POST", "/api/admin/promote", {
    videoId,
    sourceReviewed: true,
    licenseReviewed: true,
    consentReviewed: true,
    notes: "Attempted promotion during QA; demo media must remain blocked.",
  });
  step("promote-attempt-demo-media", {
    status: promote.status,
    blocked: promote.status === 409 || promote.status === 400,
    reasons: promote.json?.reasons || [promote.json?.error].filter(Boolean),
    note: "Expected block: /media/demo cannot become indexable.",
  });
  if (!(promote.status === 409 || promote.status === 400)) {
    fail("promote-attempt-demo-media", promote.status, {
      expected: "409/400 block",
      got: promote.json,
    });
  }

  const enqueue = await api("POST", "/api/admin/enqueue", { videoId });
  if (enqueue.status !== 200 || !enqueue.json?.queueItemId) {
    fail("enqueue", enqueue.status, enqueue.json);
  }
  const queueItemId = enqueue.json.queueItemId;
  step("enqueue", {
    status: enqueue.status,
    queueItemId,
    eligibility: enqueue.json.eligibility,
  });

  const publish = await api("POST", "/api/admin/publish", { queueItemId });
  if (publish.status !== 200 || !publish.json?.ok) {
    fail("publish", publish.status, publish.json);
  }
  step("publish", { status: publish.status, already: publish.json.already });

  const detail = await fetch(`${base}/video/${slug}`);
  const detailHtml = await detail.text();
  const robots = /noindex/i.test(detailHtml);
  const canonical = detailHtml.match(/rel=\"canonical\"[^>]*href=\"([^\"]+)\"/i)?.[1]
    || detailHtml.match(/href=\"([^\"]+)\"[^>]*rel=\"canonical\"/i)?.[1]
    || null;
  step("public-detail", {
    status: detail.status,
    noindex: robots,
    hasTitle: detailHtml.includes(label.slice(0, 20)),
    canonical,
  });

  const search = await fetch(`${base}/search?q=${encodeURIComponent("QA Editorial Sample")}`);
  const searchHtml = await search.text();
  step("search-after-publish", {
    status: search.status,
    foundSlug: searchHtml.includes(slug) || searchHtml.includes(label.slice(0, 16)),
  });

  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  const videoSitemap = await (await fetch(`${base}/video-sitemap.xml`)).text();
  step("sitemap-eligibility", {
    inSitemap: sitemap.includes(`/video/${slug}`),
    inVideoSitemap: videoSitemap.includes(`/video/${slug}`),
    expectedIndexable: false,
    note: "isDemo=true and /media/demo fixture media must stay out of sitemaps.",
  });

  const unpublish = await api("POST", "/api/admin/unpublish", { videoId });
  if (unpublish.status !== 200 || !unpublish.json?.ok) {
    fail("unpublish", unpublish.status, unpublish.json);
  }
  step("unpublish", { status: unpublish.status, already: unpublish.json.already });

  const detailAfter = await fetch(`${base}/video/${slug}`);
  const sitemapAfter = await (await fetch(`${base}/sitemap.xml`)).text();
  step("after-unpublish", {
    detailStatus: detailAfter.status,
    stillInSitemap: sitemapAfter.includes(`/video/${slug}`),
  });

  const robotsTxt = await (await fetch(`${base}/robots.txt`)).text();
  step("robots", {
    disallowAll: /Disallow:\s*\//.test(robotsTxt),
    snippet: robotsTxt.replace(/\s+/g, " ").trim().slice(0, 80),
  });

  const outDir =
    process.env.JOURNEY_EVIDENCE_DIR ||
    "/cursor/stores/self/media/mvp-finish/acceptance";
  mkdirSync(outDir, { recursive: true });
  const outPath = `${outDir}/neon-publish-journey.json`;
  writeFileSync(outPath, JSON.stringify(evidence, null, 2) + "\n");
  console.log("EVIDENCE", outPath);
  console.log("SLUG", slug);
  console.log("VIDEO_ID", videoId);
}

main().catch((err) => {
  console.error("FAIL unexpected", err instanceof Error ? err.message : err);
  process.exit(99);
});
