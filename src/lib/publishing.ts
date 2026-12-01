import { createHash } from "node:crypto";
import {
  ConnectorType,
  ImportItemStatus,
  JobLogLevel,
  ModerationStatus,
  Prisma,
  RightsStatus,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { screenKeywordPhrase, slugifyKeyword } from "@/lib/prohibited-terms";
import { isAllowedMediaReference } from "@/lib/admin-video-edit";

export type ImportRow = {
  title: string;
  description?: string;
  externalId?: string;
  category?: string;
  keywords?: string;
  durationSeconds?: number;
  thumbnailUrl?: string;
  streamUrl?: string;
  rightsStatus?: RightsStatus;
  ageVerifiedClaim?: boolean;
  consentDocumented?: boolean;
};

export type EligibilityResult = {
  ok: boolean;
  reasons: string[];
};

export function contentHashFor(input: {
  title: string;
  externalId?: string | null;
  description?: string | null;
}) {
  const basis = [
    (input.externalId || "").trim().toLowerCase(),
    input.title.trim().toLowerCase(),
    (input.description || "").trim().toLowerCase().slice(0, 280),
  ].join("|");
  return createHash("sha256").update(basis).digest("hex");
}

export function suggestSeo(title: string, description?: string | null) {
  const cleanTitle = title.trim().replace(/\s+/g, " ");
  const seoTitle = `${cleanTitle} | Callum`.slice(0, 60);
  const seoDescription = (description?.trim() || `${cleanTitle} on Callum.`)
    .replace(/\s+/g, " ")
    .slice(0, 155);
  return { seoTitle, seoDescription };
}

export function parsePublishCsv(text: string): ImportRow[] {
  const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return [];

  const header = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const hasHeader = header.includes("title");
  const start = hasHeader ? 1 : 0;
  const idx = (name: string) => header.indexOf(name);

  const rows: ImportRow[] = [];
  for (const line of lines.slice(start)) {
    const cols = splitCsvLine(line);
    const title = (hasHeader ? cols[idx("title")] : cols[0])?.trim();
    if (!title) continue;
    rows.push({
      title,
      description: pick(cols, hasHeader, idx("description"), 1),
      externalId: pick(cols, hasHeader, idx("external_id"), 2),
      category: pick(cols, hasHeader, idx("category"), 3),
      keywords: pick(cols, hasHeader, idx("keywords"), 4),
      durationSeconds: num(pick(cols, hasHeader, idx("duration_seconds"), 5)),
      thumbnailUrl: pick(cols, hasHeader, idx("thumbnail_url"), 6),
      streamUrl: pick(cols, hasHeader, idx("stream_url"), 7),
      rightsStatus: (pick(cols, hasHeader, idx("rights_status"), 8) as RightsStatus) || undefined,
      ageVerifiedClaim: bool(pick(cols, hasHeader, idx("age_verified"), 9)),
      consentDocumented: bool(pick(cols, hasHeader, idx("consent_documented"), 10)),
    });
  }
  return rows;
}

function pick(
  cols: string[],
  hasHeader: boolean,
  namedIdx: number,
  fallbackIdx: number,
) {
  if (hasHeader) {
    if (namedIdx < 0) return undefined;
    return cols[namedIdx]?.trim() || undefined;
  }
  return cols[fallbackIdx]?.trim() || undefined;
}

function num(value?: string) {
  if (!value) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

function bool(value?: string) {
  if (!value) return undefined;
  return ["1", "true", "yes", "y"].includes(value.toLowerCase());
}

function splitCsvLine(line: string) {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

export async function writeJobLog(opts: {
  jobType: string;
  message: string;
  level?: JobLogLevel;
  meta?: Record<string, unknown>;
  importJobId?: string;
}) {
  return prisma.jobLog.create({
    data: {
      jobType: opts.jobType,
      level: opts.level ?? "INFO",
      message: opts.message,
      meta: opts.meta ? JSON.stringify(opts.meta) : null,
      importJobId: opts.importJobId,
    },
  });
}

/** Synthetic/demo fixture paths must never become publicly indexable. */
export function isDemoFixtureMedia(url?: string | null): boolean {
  if (!url) return false;
  try {
    const path = url.startsWith("http://") || url.startsWith("https://")
      ? new URL(url).pathname
      : url.split(/[?#]/, 1)[0];
    return path === "/media/demo" || path.startsWith("/media/demo/");
  } catch {
    return /\/media\/demo(?:\/|$)/.test(url);
  }
}

export function evaluatePublishEligibility(video: {
  title: string;
  moderationStatus: ModerationStatus;
  rightsStatus: RightsStatus;
  ageVerifiedClaim: boolean;
  consentDocumented: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  streamUrl?: string | null;
  source?: { isTrusted: boolean; authStatus: string; requiresCommercialAuth: boolean } | null;
}) {
  const reasons: string[] = [];

  if (video.moderationStatus !== "APPROVED") {
    reasons.push("Moderation must be APPROVED before publish.");
  }
  if (video.rightsStatus !== "CLEARED" && video.rightsStatus !== "LICENSED") {
    reasons.push("Rights must be CLEARED or LICENSED.");
  }
  if (!video.ageVerifiedClaim) {
    reasons.push("Age verification claim is required.");
  }
  if (!video.consentDocumented) {
    reasons.push("Consent documentation is required.");
  }
  if (!video.seoTitle || !video.seoDescription) {
    reasons.push("SEO title and description are required.");
  }
  if (!video.streamUrl || !isAllowedMediaReference(video.streamUrl)) {
    reasons.push("A safe, playable media URL is required for video publication.");
  }
  if (video.source?.requiresCommercialAuth && video.source.authStatus !== "AUTHORIZED") {
    reasons.push("Source connector requires commercial authorization before live publish.");
  }
  if (screenKeywordPhrase(video.title).hit) {
    reasons.push("Title matches a prohibited term pattern.");
  }

  return { ok: reasons.length === 0, reasons } satisfies EligibilityResult;
}

/**
 * Clear isDemo only after explicit admin attestation + full rights/consent gates.
 * CSV/keyword imports always create isDemo=true; this is the only safe promotion path.
 * Demo fixture media can never be promoted (stays noindex / out of sitemaps).
 */
export function evaluateDemoPromotion(
  video: {
    isDemo: boolean;
    title: string;
    moderationStatus: ModerationStatus;
    rightsStatus: RightsStatus;
    ageVerifiedClaim: boolean;
    consentDocumented: boolean;
    seoTitle?: string | null;
    seoDescription?: string | null;
    streamUrl?: string | null;
    thumbnailUrl?: string | null;
    posterUrl?: string | null;
    rightsNotes?: string | null;
    source?: {
      isTrusted: boolean;
      isDemo: boolean;
      authStatus: string;
      requiresCommercialAuth: boolean;
    } | null;
  },
  attestation: {
    sourceReviewed: boolean;
    licenseReviewed: boolean;
    consentReviewed: boolean;
    notes?: string;
  },
): EligibilityResult {
  const reasons: string[] = [];

  if (!video.isDemo) {
    reasons.push("Title is already marked non-demo.");
    return { ok: false, reasons };
  }

  const eligibility = evaluatePublishEligibility(video);
  reasons.push(...eligibility.reasons);

  if (!attestation.sourceReviewed) {
    reasons.push("Admin must attest that the source was reviewed.");
  }
  if (!attestation.licenseReviewed) {
    reasons.push("Admin must attest that license/rights were reviewed.");
  }
  if (!attestation.consentReviewed) {
    reasons.push("Admin must attest that consent records were reviewed.");
  }
  if (!attestation.notes || attestation.notes.trim().length < 12) {
    reasons.push("Promotion notes are required (explicit review rationale).");
  }
  if (!video.rightsNotes || video.rightsNotes.trim().length < 8) {
    reasons.push("Rights notes must be recorded on the title before promotion.");
  }
  if (!video.source) {
    reasons.push("A source record is required before clearing the demo flag.");
  } else if (video.source.authStatus !== "AUTHORIZED" && video.source.requiresCommercialAuth) {
    reasons.push("Source connector is not authorized.");
  }
  if (
    isDemoFixtureMedia(video.streamUrl) ||
    isDemoFixtureMedia(video.thumbnailUrl) ||
    isDemoFixtureMedia(video.posterUrl)
  ) {
    reasons.push(
      "Demo fixture media (/media/demo) cannot be promoted to indexable/public catalog media.",
    );
  }

  return { ok: reasons.length === 0, reasons } satisfies EligibilityResult;
}

export async function promoteFromDemo(opts: {
  videoId: string;
  sourceReviewed: boolean;
  licenseReviewed: boolean;
  consentReviewed: boolean;
  notes: string;
  actor?: string;
}) {
  const video = await prisma.video.findUnique({
    where: { id: opts.videoId },
    include: { source: true },
  });
  if (!video) throw new Error("Video not found");

  const decision = evaluateDemoPromotion(video, {
    sourceReviewed: opts.sourceReviewed,
    licenseReviewed: opts.licenseReviewed,
    consentReviewed: opts.consentReviewed,
    notes: opts.notes,
  });
  if (!decision.ok) {
    await writeJobLog({
      jobType: "demo.promote.blocked",
      message: `Blocked demo promotion for ${video.slug}: ${decision.reasons.join(" ")}`,
      meta: { videoId: video.id, reasons: decision.reasons },
    });
    throw new Error(`Promotion blocked: ${decision.reasons.join(" ")}`);
  }

  const updated = await prisma.video.update({
    where: { id: video.id },
    data: {
      isDemo: false,
      rightsNotes: `${video.rightsNotes || ""}\nPromoted from demo by ${opts.actor || "admin"}: ${opts.notes.trim()}`.trim(),
    },
  });

  await writeJobLog({
    jobType: "demo.promote",
    message: `Cleared isDemo for ${video.slug} after source/license/consent review.`,
    meta: { videoId: video.id, actor: opts.actor || "admin" },
  });

  return { video: updated, decision };
}

async function ensureUniqueSlug(base: string) {
  let slug = slugifyKeyword(base) || `title-${Date.now()}`;
  let n = 1;
  while (await prisma.video.findUnique({ where: { slug } })) {
    n += 1;
    slug = `${slugifyKeyword(base)}-${n}`;
  }
  return slug;
}

async function resolveCategoryId(raw?: string) {
  if (!raw) return null;
  const slug = slugifyKeyword(raw);
  const existing = await prisma.category.findFirst({
    where: {
      OR: [{ slug }, { name: { equals: raw, mode: "insensitive" } }],
    },
  });
  return existing?.id ?? null;
}

async function resolveKeywordIds(raw?: string) {
  if (!raw) return [] as string[];
  const labels = raw
    .split(/[|;,]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 12);
  const ids: string[] = [];
  for (const label of labels) {
    const slug = `${slugifyKeyword(label)}-us`;
    const screen = screenKeywordPhrase(label);
    if (screen.hit) continue;
    const kw = await prisma.keyword.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        label,
        countryCode: "us",
        source: "import",
        metricsMode: "unknown",
        reviewStatus: "PENDING",
      },
    });
    ids.push(kw.id);
  }
  return ids;
}

export async function runCsvImport(opts: {
  csv: string;
  sourceId?: string;
  createdBy?: string;
}) {
  const rows = parsePublishCsv(opts.csv).slice(0, 100);
  const source =
    (opts.sourceId
      ? await prisma.source.findUnique({ where: { id: opts.sourceId } })
      : await prisma.source.findUnique({ where: { slug: "csv-authorized-import" } })) ??
    (await prisma.source.create({
      data: {
        name: "CSV authorized import",
        slug: "csv-authorized-import",
        connectorType: "CSV",
        authStatus: "AUTHORIZED",
        isTrusted: true,
        isDemo: true,
        notes: "Demo-authorized CSV connector for Milestone 4. Not a scrape.",
      },
    }));

  if (source.connectorType === "REDDIT_STUB" || source.requiresCommercialAuth) {
    if (source.authStatus !== "AUTHORIZED") {
      throw new Error(
        "This connector is not authorized for live import. Reddit remains a stub pending commercial authorization.",
      );
    }
  }

  const job = await prisma.importJob.create({
    data: {
      sourceId: source.id,
      connector: source.connectorType,
      status: "RUNNING",
      filename: "paste.csv",
      itemCount: rows.length,
    },
  });

  await writeJobLog({
    jobType: "import.csv",
    importJobId: job.id,
    message: `Started CSV import with ${rows.length} row(s) from source ${source.slug}.`,
  });

  let importedCount = 0;
  let duplicateCount = 0;
  let rejectedCount = 0;

  for (const row of rows) {
    const hash = contentHashFor(row);
    const titleScreen = screenKeywordPhrase(row.title);
    const seo = suggestSeo(row.title, row.description);

    if (titleScreen.hit) {
      rejectedCount += 1;
      await prisma.importJobItem.create({
        data: {
          jobId: job.id,
          status: "REJECTED",
          rawTitle: row.title,
          rawDescription: row.description,
          rawExternalId: row.externalId,
          rawCategory: row.category,
          rawKeywords: row.keywords,
          suggestedSeoTitle: seo.seoTitle,
          suggestedSeoDescription: seo.seoDescription,
          message: `Rejected: ${titleScreen.reason}`,
        },
      });
      continue;
    }

    const existing = await prisma.video.findFirst({
      where: {
        OR: [
          { contentHash: hash },
          row.externalId ? { externalId: row.externalId } : undefined,
          { title: { equals: row.title, mode: "insensitive" } },
        ].filter(Boolean) as Prisma.VideoWhereInput[],
      },
    });

    if (existing) {
      duplicateCount += 1;
      await prisma.importJobItem.create({
        data: {
          jobId: job.id,
          status: "DUPLICATE",
          rawTitle: row.title,
          rawDescription: row.description,
          rawExternalId: row.externalId,
          rawCategory: row.category,
          rawKeywords: row.keywords,
          suggestedSeoTitle: seo.seoTitle,
          suggestedSeoDescription: seo.seoDescription,
          message: `Duplicate of ${existing.slug}`,
          videoId: existing.id,
        },
      });
      continue;
    }

    const slug = await ensureUniqueSlug(row.title);
    const categoryId = await resolveCategoryId(row.category);
    const keywordIds = await resolveKeywordIds(row.keywords);

    const video = await prisma.video.create({
      data: {
        slug,
        title: row.title.trim(),
        description: row.description?.trim() || null,
        durationSeconds: row.durationSeconds,
        thumbnailUrl: row.thumbnailUrl,
        streamUrl: row.streamUrl,
        externalId: row.externalId || null,
        contentHash: hash,
        isDemo: true,
        publishStatus: "DRAFT",
        moderationStatus: "PENDING",
        rightsStatus: row.rightsStatus || "UNKNOWN",
        rightsNotes: "Imported via authorized CSV connector. Rights still require review.",
        ageVerifiedClaim: Boolean(row.ageVerifiedClaim),
        consentDocumented: Boolean(row.consentDocumented),
        seoTitle: seo.seoTitle,
        seoDescription: seo.seoDescription,
        canonicalPath: `/video/${slug}`,
        sourceId: source.id,
        categories: categoryId
          ? { create: [{ categoryId }] }
          : undefined,
        keywords: keywordIds.length
          ? { create: keywordIds.map((keywordId) => ({ keywordId })) }
          : undefined,
      },
    });

    importedCount += 1;
    await prisma.importJobItem.create({
      data: {
        jobId: job.id,
        status: "IMPORTED",
        rawTitle: row.title,
        rawDescription: row.description,
        rawExternalId: row.externalId,
        rawCategory: row.category,
        rawKeywords: row.keywords,
        suggestedSeoTitle: seo.seoTitle,
        suggestedSeoDescription: seo.seoDescription,
        message: "Imported as draft pending moderation.",
        videoId: video.id,
      },
    });
  }

  const completed = await prisma.importJob.update({
    where: { id: job.id },
    data: {
      status: "COMPLETED",
      importedCount,
      duplicateCount,
      rejectedCount,
      completedAt: new Date(),
    },
  });

  await writeJobLog({
    jobType: "import.csv",
    importJobId: job.id,
    message: `CSV import completed. imported=${importedCount} duplicates=${duplicateCount} rejected=${rejectedCount}`,
  });

  return completed;
}

export async function enqueueForPublish(opts: {
  videoId: string;
  scheduledAt?: Date | null;
  createdBy?: string;
  notes?: string;
}) {
  const video = await prisma.video.findUnique({
    where: { id: opts.videoId },
    include: { source: true },
  });
  if (!video) throw new Error("Video not found");

  const eligibility = evaluatePublishEligibility(video);
  const moderationApproved = video.moderationStatus === "APPROVED";

  // Never auto-mark as publishable without both gates.
  const canQueue = moderationApproved; // can enter queue while eligibility incomplete, but cannot publish
  if (!canQueue) {
    throw new Error("Moderation must be APPROVED before entering the publish queue.");
  }

  const item = await prisma.publishQueueItem.create({
    data: {
      videoId: video.id,
      status: "QUEUED",
      scheduledAt: opts.scheduledAt ?? null,
      notes: opts.notes,
      createdBy: opts.createdBy,
      eligibilityPassed: eligibility.ok,
      eligibilityNotes: eligibility.reasons.join(" ") || "Eligible.",
      moderationApproved,
    },
  });

  await prisma.video.update({
    where: { id: video.id },
    data: { publishStatus: "QUEUED" },
  });

  await writeJobLog({
    jobType: "publish.enqueue",
    message: `Queued ${video.slug}. eligibility=${eligibility.ok} scheduled=${opts.scheduledAt?.toISOString() || "immediate-on-run"}`,
    meta: { queueItemId: item.id, reasons: eligibility.reasons },
  });

  return { item, eligibility };
}

export async function publishQueueItem(queueItemId: string, actor = "admin") {
  const item = await prisma.publishQueueItem.findUnique({
    where: { id: queueItemId },
    include: { video: { include: { source: true } } },
  });
  if (!item) throw new Error("Queue item not found");
  if (item.status === "PUBLISHED") return { already: true, item };

  if (item.scheduledAt && item.scheduledAt.getTime() > Date.now()) {
    throw new Error(`Scheduled for ${item.scheduledAt.toISOString()}. Not due yet.`);
  }

  const eligibility = evaluatePublishEligibility(item.video);
  if (!eligibility.ok || item.video.moderationStatus !== "APPROVED") {
    await prisma.publishQueueItem.update({
      where: { id: item.id },
      data: {
        eligibilityPassed: false,
        eligibilityNotes: eligibility.reasons.join(" "),
        moderationApproved: item.video.moderationStatus === "APPROVED",
      },
    });
    await writeJobLog({
      jobType: "publish.blocked",
      level: "WARN",
      message: `Blocked publish for ${item.video.slug}: ${eligibility.reasons.join(" ")}`,
    });
    throw new Error(`Publish blocked: ${eligibility.reasons.join(" ")}`);
  }

  const now = new Date();
  await prisma.$transaction([
    prisma.video.update({
      where: { id: item.videoId },
      data: {
        publishStatus: "PUBLISHED",
        publishedAt: now,
        seoTitle: item.video.seoTitle ?? `${item.video.title} | Callum`,
        seoDescription: item.video.seoDescription ?? item.video.description,
        canonicalPath: `/video/${item.video.slug}`,
      },
    }),
    prisma.publishQueueItem.update({
      where: { id: item.id },
      data: {
        status: "PUBLISHED",
        publishedAt: now,
        eligibilityPassed: true,
        eligibilityNotes: "Eligible.",
        moderationApproved: true,
      },
    }),
  ]);

  const publishedCount = await prisma.video.count({ where: { publishStatus: "PUBLISHED" } });
  await prisma.sitemapRefresh.create({
    data: {
      triggeredBy: actor,
      videoCount: publishedCount,
      note: `Auto sitemap refresh after publishing ${item.video.slug}`,
    },
  });

  await writeJobLog({
    jobType: "publish.success",
    message: `Published ${item.video.slug}. Sitemap refresh recorded (${publishedCount} published videos).`,
  });

  return { already: false, item };
}

export async function unpublishVideo(videoId: string, actor = "admin") {
  const video = await prisma.video.findUnique({ where: { id: videoId } });
  if (!video) throw new Error("Video not found");
  if (video.publishStatus !== "PUBLISHED") {
    return { already: true as const, video };
  }

  await prisma.$transaction([
    prisma.video.update({
      where: { id: videoId },
      data: {
        publishStatus: "UNPUBLISHED",
      },
    }),
    prisma.publishQueueItem.updateMany({
      where: { videoId, status: "PUBLISHED" },
      data: {
        status: "UNPUBLISHED",
        eligibilityNotes: `Unpublished by ${actor}`,
      },
    }),
  ]);

  const publishedCount = await prisma.video.count({ where: { publishStatus: "PUBLISHED" } });
  await prisma.sitemapRefresh.create({
    data: {
      triggeredBy: actor,
      videoCount: publishedCount,
      note: `Sitemap refresh after unpublishing ${video.slug}`,
    },
  });

  await writeJobLog({
    jobType: "publish.unpublish",
    message: `Unpublished ${video.slug}. Public catalog and sitemap eligibility removed.`,
  });

  return { already: false as const, video };
}

export async function runDueScheduledPublishes(actor = "scheduler") {
  const due = await prisma.publishQueueItem.findMany({
    where: {
      status: "QUEUED",
      OR: [{ scheduledAt: null }, { scheduledAt: { lte: new Date() } }],
    },
    include: { video: true },
    orderBy: [{ scheduledAt: "asc" }, { createdAt: "asc" }],
    take: 50,
  });

  const results: { id: string; ok: boolean; error?: string }[] = [];
  for (const item of due) {
    try {
      await publishQueueItem(item.id, actor);
      results.push({ id: item.id, ok: true });
    } catch (err) {
      results.push({
        id: item.id,
        ok: false,
        error: err instanceof Error ? err.message : "failed",
      });
    }
  }

  await writeJobLog({
    jobType: "publish.scheduler",
    message: `Scheduler run processed ${due.length} item(s). success=${results.filter((r) => r.ok).length}`,
    meta: { results },
  });

  return results;
}

export async function listConnectorSources() {
  return prisma.source.findMany({
    orderBy: [{ connectorType: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { videos: true, importJobs: true } },
    },
  });
}

export function redditConnectorStubNote() {
  return "Reddit connector is a stub only. Commercial authorization and partner approval are required before any live Reddit ingestion. Callum will not scrape protected sources.";
}

export type { ConnectorType, ImportItemStatus };
