import { Suspense } from "react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { SearchForm } from "@/components/search/SearchForm";
import { VideoGrid } from "@/components/video/VideoGrid";
import { CatalogNotice, DbUnavailableNotice } from "@/components/layout/DbStatus";
import { pageMetadata } from "@/lib/seo";
import { isDatabaseConfigured } from "@/lib/db";
import { listCategoriesResult, listPublishedVideosResult } from "@/lib/videos";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Search",
  description: "Search and filter the labeled demo adult video catalog.",
  path: "/search",
  noIndex: process.env.VERCEL_ENV !== "production",
});

type Props = { searchParams: Promise<{ q?: string; category?: string }> };

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const [categoriesResult, videosResult] = await Promise.all([
    listCategoriesResult(),
    listPublishedVideosResult({
      q: sp.q || undefined,
      categorySlug: sp.category || undefined,
      take: 32,
      cardsOnly: true,
    }),
  ]);
  const dbFailed =
    categoriesResult.status === "error" || videosResult.status === "error";
  const categories = categoriesResult.status === "ok" ? categoriesResult.data : [];
  const videos = videosResult.status === "ok" ? videosResult.data : [];

  return (
    <div>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Search", path: "/search" },
        ]}
      />
      <header className="motion-fade-up section-heading" style={{ marginBottom: 28, maxWidth: 640, alignItems: "start" }}>
        <div>
          <p className="type-meta" style={{ marginBottom: 8 }}>
            Catalog
          </p>
          <h1 className="type-title" style={{ margin: "0 0 10px" }}>
            Search
          </h1>
          <p className="type-body" style={{ margin: 0 }}>
            Filter the demo catalog by title, description, or category.
          </p>
        </div>
      </header>
      {!isDatabaseConfigured() ? <DbUnavailableNotice /> : null}
      {dbFailed ? (
        <CatalogNotice
          title="Search unavailable"
          body="The database is configured but catalog queries failed. Check Postgres connectivity and retry."
        />
      ) : null}
      <Suspense
        fallback={
          <div className="skel" style={{ height: 48 }}>
            <span className="skel-noise" />
            <span className="skel-pulse" />
          </div>
        }
      >
        <SearchForm categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
      </Suspense>
      <div style={{ marginTop: 32 }}>
        {!dbFailed ? (
          <VideoGrid
            videos={videos}
            emptyTitle="No matches"
            emptyBody="Try a different query or clear the category filter."
          />
        ) : null}
      </div>
    </div>
  );
}
