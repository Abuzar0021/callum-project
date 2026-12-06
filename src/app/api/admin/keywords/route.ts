import { NextResponse } from "next/server";
import { z } from "zod";
import { KeywordReviewStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { assertSameOrigin } from "@/lib/request-guards";
import {
  detectDuplicates,
  keywordsToCsv,
  listKeywords,
  parseKeywordCsv,
  upsertKeywordFromPhrase,
} from "@/lib/keywords";
import { lookupKeywordMetrics, getSemrushMode } from "@/lib/semrush";
import { keywordDraftFields } from "@/lib/keyword-drafts";

export async function GET(request: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format");
  const filters = {
    q: searchParams.get("q") || undefined,
    country: searchParams.get("country") || undefined,
    status: (searchParams.get("status") as KeywordReviewStatus | "ALL" | null) || "ALL",
    minVolume: num(searchParams.get("minVolume")),
    maxVolume: num(searchParams.get("maxVolume")),
    minDifficulty: num(searchParams.get("minDifficulty")),
    maxDifficulty: num(searchParams.get("maxDifficulty")),
    minCompetition: num(searchParams.get("minCompetition")),
    maxCompetition: num(searchParams.get("maxCompetition")),
    duplicatesOnly: searchParams.get("duplicatesOnly") === "1",
    prohibitedOnly: searchParams.get("prohibitedOnly") === "1",
    sort: (searchParams.get("sort") as "label" | "volume" | "difficulty" | "competition" | "updated") || "volume",
    dir: (searchParams.get("dir") as "asc" | "desc") || "desc",
  };

  const rows = await listKeywords(filters);

  if (format === "csv") {
    const csv = keywordsToCsv(rows);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="callum-keywords.csv"',
      },
    });
  }

  return NextResponse.json({
    mode: getSemrushMode(),
    count: rows.length,
    keywords: rows,
  });
}

const importSchema = z.object({
  csv: z.string().min(1),
  enrich: z.boolean().optional(),
});

const createSchema = z.object({
  label: z.string().min(1),
  countryCode: z.string().min(2).max(8).optional(),
  enrich: z.boolean().optional(),
});

const patchSchema = z.object({
  id: z.string().min(1),
  reviewStatus: z.enum(["PENDING", "APPROVED", "REJECTED", "PROHIBITED"]).optional(),
  videoSlug: z.string().optional(),
  unlinkVideoSlug: z.string().optional(),
  enrich: z.boolean().optional(),
  notes: z.string().optional(),
});

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const originBlock = assertSameOrigin(request);
  if (originBlock) return originBlock;

  try {
    const body = await request.json();
    const action = body.action as string;

    if (action === "import") {
      const parsed = importSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid import payload" }, { status: 400 });
      }
      const rows = parseKeywordCsv(parsed.data.csv);
      const results = [];
      for (const row of rows.slice(0, 200)) {
        results.push(
          await upsertKeywordFromPhrase({
            label: row.label,
            countryCode: row.countryCode,
            source: "csv",
            enrich: parsed.data.enrich !== false,
          }),
        );
      }
      const dupes = await detectDuplicates();
      return NextResponse.json({
        ok: true,
        imported: results.length,
        prohibited: results.filter((r) => r.keyword.prohibitedHit).length,
        duplicatesMarked: dupes,
        mode: getSemrushMode(),
        message: results[0]?.metricsMessage,
      });
    }

    if (action === "create") {
      const parsed = createSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid create payload" }, { status: 400 });
      }
      const result = await upsertKeywordFromPhrase({
        label: parsed.data.label,
        countryCode: parsed.data.countryCode,
        source: "manual",
        enrich: parsed.data.enrich !== false,
      });
      await detectDuplicates(parsed.data.countryCode || "us");
      return NextResponse.json({ ok: true, keyword: result.keyword, message: result.metricsMessage });
    }

    if (action === "create-draft") {
      const parsed = z.object({ id: z.string().min(1) }).safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Keyword ID required" }, { status: 400 });
      }
      const keyword = await prisma.keyword.findUnique({ where: { id: parsed.data.id } });
      if (!keyword) return NextResponse.json({ error: "Keyword not found" }, { status: 404 });
      let fields;
      try {
        fields = keywordDraftFields(keyword);
      } catch (error) {
        return NextResponse.json({
          error: error instanceof Error ? error.message : "Keyword is not eligible"
        }, { status: 409 });
      }
      const existing = await prisma.video.findUnique({
        where: { slug: fields.slug },
        include: { keywords: true },
      });
      if (existing && !existing.keywords.some((v) => v.keywordId === keyword.id)) {
        return NextResponse.json(
          { error: "Another record already uses this content slug" },
          { status: 409 },
        );
      }
      // Idempotent: never overwrite a draft that has already been edited.
      const video = await prisma.video.upsert({
        where: { slug: fields.slug },
        create: fields,
        update: {},
      });
      await prisma.videoKeyword.upsert({
        where: { videoId_keywordId: { videoId: video.id, keywordId: keyword.id } },
        create: { videoId: video.id, keywordId: keyword.id },
        update: {},
      });
      return NextResponse.json({
        ok: true,
        created: !existing,
        draft: { id: video.id, slug: video.slug, title: video.title },
        message: existing ? "Existing editorial draft opened." : "Draft created for editorial review.",
      });
    }

    if (action === "detect-duplicates") {
      const updated = await detectDuplicates(body.countryCode);
      return NextResponse.json({ ok: true, updated });
    }

    if (action === "enrich") {
      const ids = z.array(z.string()).parse(body.ids ?? []);
      const keywords = await prisma.keyword.findMany({ where: { id: { in: ids } } });
      const byCountry = new Map<string, typeof keywords>();
      for (const kw of keywords) {
        const list = byCountry.get(kw.countryCode) ?? [];
        list.push(kw);
        byCountry.set(kw.countryCode, list);
      }
      let updated = 0;
      let message = "";
      for (const [country, list] of byCountry) {
        const lookup = await lookupKeywordMetrics(
          list.map((k) => k.label),
          country,
        );
        message = lookup.message;
        const ops = [];
        for (const metrics of lookup.metrics) {
          const match = list.find((k) => k.label.toLowerCase() === metrics.phrase.toLowerCase());
          if (!match) continue;
          ops.push(
            prisma.keyword.update({
              where: { id: match.id },
              data: {
                searchVolume: metrics.searchVolume,
                cpc: metrics.cpc,
                competition: metrics.competition,
                difficulty: metrics.difficulty,
                metricsMode: metrics.mode,
                lastEnrichedAt: new Date(),
              },
            }),
          );
        }
        if (ops.length) {
          await prisma.$transaction(ops);
          updated += ops.length;
        }
      }
      return NextResponse.json({ ok: true, updated, mode: getSemrushMode(), message });
    }

    if (action === "patch") {
      const parsed = patchSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid patch payload" }, { status: 400 });
      }

      const keyword = await prisma.keyword.findUnique({ where: { id: parsed.data.id } });
      if (!keyword) return NextResponse.json({ error: "Keyword not found" }, { status: 404 });

      if (parsed.data.reviewStatus) {
        if (keyword.prohibitedHit && parsed.data.reviewStatus === "APPROVED") {
          return NextResponse.json(
            { error: "Cannot approve a prohibited keyword hit" },
            { status: 409 },
          );
        }
        await prisma.keyword.update({
          where: { id: keyword.id },
          data: {
            reviewStatus: parsed.data.reviewStatus,
            notes: parsed.data.notes ?? keyword.notes,
          },
        });
      }

      if (parsed.data.videoSlug) {
        const video = await prisma.video.findUnique({ where: { slug: parsed.data.videoSlug } });
        if (!video) return NextResponse.json({ error: "Video not found" }, { status: 404 });
        await prisma.videoKeyword.upsert({
          where: { videoId_keywordId: { videoId: video.id, keywordId: keyword.id } },
          update: {},
          create: { videoId: video.id, keywordId: keyword.id },
        });
      }

      if (parsed.data.unlinkVideoSlug) {
        const video = await prisma.video.findUnique({
          where: { slug: parsed.data.unlinkVideoSlug },
        });
        if (video) {
          await prisma.videoKeyword.deleteMany({
            where: { videoId: video.id, keywordId: keyword.id },
          });
        }
      }

      if (parsed.data.enrich) {
        const lookup = await lookupKeywordMetrics([keyword.label], keyword.countryCode);
        const metrics = lookup.metrics[0];
        if (metrics) {
          await prisma.keyword.update({
            where: { id: keyword.id },
            data: {
              searchVolume: metrics.searchVolume,
              cpc: metrics.cpc,
              competition: metrics.competition,
              difficulty: metrics.difficulty,
              metricsMode: metrics.mode,
              lastEnrichedAt: new Date(),
            },
          });
        }
        return NextResponse.json({ ok: true, message: lookup.message, mode: lookup.mode });
      }

      const fresh = await prisma.keyword.findUnique({
        where: { id: keyword.id },
        include: {
          videos: { include: { video: { select: { slug: true, title: true } } } },
        },
      });
      return NextResponse.json({ ok: true, keyword: fresh });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 },
    );
  }
}

function num(value: string | null) {
  if (value == null || value === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}
