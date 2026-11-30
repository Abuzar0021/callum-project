import { Suspense } from "react";
import { redirect } from "next/navigation";
import { KeywordReviewStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { listKeywords } from "@/lib/keywords";
import { getSemrushMode, hasSemrushCredentials } from "@/lib/semrush";
import { KeywordDashboard } from "@/components/admin/KeywordDashboard";
import { pageMetadata } from "@/lib/seo";
import { Skeleton } from "@/components/ui/Skeleton";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Keywords",
  description: "Callum keyword intelligence dashboard",
  path: "/admin/keywords",
  noIndex: true,
});

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function num(value: string | undefined) {
  if (!value) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export default async function AdminKeywordsPage({ searchParams }: Props) {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");

  const sp = await searchParams;
  const mode = getSemrushMode();
  const modeMessage = hasSemrushCredentials()
    ? "SEMRUSH_API_KEY is set. Enrichment uses live Semrush when requested."
    : "SEMRUSH_API_KEY is not set. Enrichment uses labeled demo metrics only. No live Semrush calls are made.";

  const keywords = await listKeywords({
    q: one(sp.q),
    country: one(sp.country),
    status: (one(sp.status) as KeywordReviewStatus | "ALL" | undefined) || "ALL",
    minVolume: num(one(sp.minVolume)),
    maxVolume: num(one(sp.maxVolume)),
    minDifficulty: num(one(sp.minDifficulty)),
    maxDifficulty: num(one(sp.maxDifficulty)),
    minCompetition: num(one(sp.minCompetition)),
    maxCompetition: num(one(sp.maxCompetition)),
    duplicatesOnly: one(sp.duplicatesOnly) === "1",
    prohibitedOnly: one(sp.prohibitedOnly) === "1",
    sort: (one(sp.sort) as "label" | "volume" | "difficulty" | "competition" | "updated") || "volume",
    dir: (one(sp.dir) as "asc" | "desc") || "desc",
  });

  const videos = await prisma.video.findMany({
    where: { publishStatus: "PUBLISHED" },
    select: { slug: true, title: true },
    orderBy: { title: "asc" },
    take: 200,
  });

  return (
    <div className="motion-fade-up">
      <h1 className="type-title" style={{ margin: "0 0 8px" }}>
        Keyword intelligence
      </h1>
      <p className="type-body" style={{ marginBottom: 20, maxWidth: 720 }}>
        Dense keyword review for catalog planning. Import CSV, filter by volume/difficulty/competition,
        screen prohibited terms, approve phrases, and link them to published titles.
      </p>
      <Suspense
        fallback={
          <div style={{ display: "grid", gap: 10 }}>
            <Skeleton style={{ height: 48 }} />
            <Skeleton style={{ height: 240 }} />
          </div>
        }
      >
        <KeywordDashboard
          mode={mode}
          modeMessage={modeMessage}
          keywords={keywords}
          videoOptions={videos}
        />
      </Suspense>
    </div>
  );
}
