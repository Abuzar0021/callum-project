import { KeywordReviewStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { lookupKeywordMetrics } from "@/lib/semrush";
import { screenKeywordPhrase, slugifyKeyword } from "@/lib/prohibited-terms";

export type KeywordFilters = {
  q?: string;
  country?: string;
  status?: KeywordReviewStatus | "ALL";
  minVolume?: number;
  maxVolume?: number;
  minDifficulty?: number;
  maxDifficulty?: number;
  minCompetition?: number;
  maxCompetition?: number;
  duplicatesOnly?: boolean;
  prohibitedOnly?: boolean;
  sort?: "label" | "volume" | "difficulty" | "competition" | "updated";
  dir?: "asc" | "desc";
};

export async function listKeywords(filters: KeywordFilters = {}) {
  const where: Prisma.KeywordWhereInput = {};

  if (filters.q) {
    where.label = { contains: filters.q, mode: "insensitive" };
  }
  if (filters.country) where.countryCode = filters.country.toLowerCase();
  if (filters.status && filters.status !== "ALL") where.reviewStatus = filters.status;
  if (filters.duplicatesOnly) where.isDuplicate = true;
  if (filters.prohibitedOnly) where.prohibitedHit = true;

  if (
    filters.minVolume != null ||
    filters.maxVolume != null
  ) {
    where.searchVolume = {};
    if (filters.minVolume != null) where.searchVolume.gte = filters.minVolume;
    if (filters.maxVolume != null) where.searchVolume.lte = filters.maxVolume;
  }
  if (filters.minDifficulty != null || filters.maxDifficulty != null) {
    where.difficulty = {};
    if (filters.minDifficulty != null) where.difficulty.gte = filters.minDifficulty;
    if (filters.maxDifficulty != null) where.difficulty.lte = filters.maxDifficulty;
  }
  if (filters.minCompetition != null || filters.maxCompetition != null) {
    where.competition = {};
    if (filters.minCompetition != null) where.competition.gte = filters.minCompetition;
    if (filters.maxCompetition != null) where.competition.lte = filters.maxCompetition;
  }

  const dir = filters.dir === "asc" ? "asc" : "desc";
  const orderBy: Prisma.KeywordOrderByWithRelationInput[] = (() => {
    switch (filters.sort) {
      case "label":
        return [{ label: dir }];
      case "difficulty":
        return [{ difficulty: dir }, { label: "asc" }];
      case "competition":
        return [{ competition: dir }, { label: "asc" }];
      case "updated":
        return [{ updatedAt: dir }];
      case "volume":
      default:
        return [{ searchVolume: dir }, { label: "asc" }];
    }
  })();

  return prisma.keyword.findMany({
    where,
    orderBy,
    include: {
      videos: { include: { video: { select: { id: true, slug: true, title: true } } } },
      duplicateOf: { select: { id: true, slug: true, label: true } },
      _count: { select: { duplicates: true, videos: true } },
    },
    take: 500,
  });
}

async function loadProhibitedExtra() {
  return prisma.prohibitedTerm.findMany();
}

export async function upsertKeywordFromPhrase(opts: {
  label: string;
  countryCode?: string;
  source?: string;
  enrich?: boolean;
  notes?: string;
}) {
  const label = opts.label.trim();
  const countryCode = (opts.countryCode || "us").toLowerCase();
  const slugBase = slugifyKeyword(label);
  const slug = `${slugBase}-${countryCode}`;
  const prohibitedExtra = await loadProhibitedExtra();
  const screen = screenKeywordPhrase(label, prohibitedExtra);

  let metrics = null as Awaited<ReturnType<typeof lookupKeywordMetrics>>["metrics"][number] | null;
  let metricsMessage = "";
  if (opts.enrich !== false) {
    const lookup = await lookupKeywordMetrics([label], countryCode);
    metrics = lookup.metrics[0] ?? null;
    metricsMessage = lookup.message;
  }

  const existing = await prisma.keyword.findUnique({ where: { slug } });
  const duplicateCanonical = await prisma.keyword.findFirst({
    where: {
      countryCode,
      label: { equals: label, mode: "insensitive" },
      NOT: existing ? { id: existing.id } : undefined,
      isDuplicate: false,
    },
    orderBy: { createdAt: "asc" },
  });

  const reviewStatus: KeywordReviewStatus = screen.hit
    ? "PROHIBITED"
    : existing?.reviewStatus === "APPROVED"
      ? "APPROVED"
      : existing?.reviewStatus === "REJECTED"
        ? "REJECTED"
        : "PENDING";

  const data = {
    label,
    countryCode,
    source: opts.source || "manual",
    notes: opts.notes,
    searchVolume: metrics?.searchVolume ?? existing?.searchVolume ?? null,
    cpc: metrics?.cpc ?? existing?.cpc ?? null,
    competition: metrics?.competition ?? existing?.competition ?? null,
    difficulty: metrics?.difficulty ?? existing?.difficulty ?? null,
    metricsMode: metrics?.mode ?? existing?.metricsMode ?? "unknown",
    lastEnrichedAt: metrics ? new Date() : existing?.lastEnrichedAt ?? null,
    prohibitedHit: screen.hit,
    prohibitedReason: screen.reason ?? null,
    reviewStatus,
    isDuplicate: Boolean(duplicateCanonical),
    duplicateOfId: duplicateCanonical?.id ?? null,
  };

  const keyword = existing
    ? await prisma.keyword.update({ where: { id: existing.id }, data })
    : await prisma.keyword.create({ data: { slug, ...data } });

  return { keyword, metricsMessage, screen };
}

export async function detectDuplicates(countryCode?: string) {
  const keywords = await prisma.keyword.findMany({
    where: countryCode ? { countryCode } : undefined,
    orderBy: [{ createdAt: "asc" }],
  });

  const groups = new Map<string, typeof keywords>();
  for (const kw of keywords) {
    const key = `${kw.countryCode}::${kw.label.trim().toLowerCase()}`;
    const list = groups.get(key) ?? [];
    list.push(kw);
    groups.set(key, list);
  }

  let updated = 0;
  for (const list of groups.values()) {
    if (list.length < 2) {
      const only = list[0];
      if (only && (only.isDuplicate || only.duplicateOfId)) {
        await prisma.keyword.update({
          where: { id: only.id },
          data: { isDuplicate: false, duplicateOfId: null },
        });
        updated++;
      }
      continue;
    }
    const [canonical, ...dupes] = list;
    await prisma.keyword.update({
      where: { id: canonical.id },
      data: { isDuplicate: false, duplicateOfId: null },
    });
    for (const d of dupes) {
      await prisma.keyword.update({
        where: { id: d.id },
        data: { isDuplicate: true, duplicateOfId: canonical.id },
      });
      updated++;
    }
  }
  return updated;
}

export function keywordsToCsv(
  rows: {
    label: string;
    countryCode: string;
    searchVolume: number | null;
    difficulty: number | null;
    competition: number | null;
    cpc: number | null;
    reviewStatus: string;
    source: string;
    metricsMode: string;
    prohibitedHit: boolean;
    slug: string;
  }[],
) {
  const header = [
    "slug",
    "label",
    "country",
    "volume",
    "difficulty",
    "competition",
    "cpc",
    "status",
    "source",
    "metrics_mode",
    "prohibited",
  ];
  const lines = [header.join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.slug,
        csvEscape(r.label),
        r.countryCode,
        r.searchVolume ?? "",
        r.difficulty ?? "",
        r.competition ?? "",
        r.cpc ?? "",
        r.reviewStatus,
        r.source,
        r.metricsMode,
        r.prohibitedHit ? "yes" : "no",
      ].join(","),
    );
  }
  return lines.join("\n");
}

function csvEscape(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function parseKeywordCsv(text: string) {
  const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return [] as { label: string; countryCode: string }[];

  const header = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const hasHeader = header.includes("label") || header.includes("keyword") || header.includes("phrase");
  const start = hasHeader ? 1 : 0;
  const labelIdx = hasHeader
    ? Math.max(header.indexOf("label"), header.indexOf("keyword"), header.indexOf("phrase"))
    : 0;
  const countryIdx = hasHeader ? header.indexOf("country") : 1;

  const rows: { label: string; countryCode: string }[] = [];
  for (const line of lines.slice(start)) {
    const cols = splitCsvLine(line);
    const label = cols[labelIdx >= 0 ? labelIdx : 0]?.trim();
    if (!label) continue;
    const country =
      countryIdx >= 0 && cols[countryIdx] ? cols[countryIdx].trim().toLowerCase() : "us";
    rows.push({ label, countryCode: country || "us" });
  }
  return rows;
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
