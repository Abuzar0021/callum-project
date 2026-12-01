import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { VideoGrid } from "@/components/video/VideoGrid";
import { VideoGridSkeleton } from "@/components/ui/Skeleton";
import { AdSlot } from "@/components/ads/AdSlot";
import { pageMetadata } from "@/lib/seo";
import { getCategory, listCategories, listPublishedVideos } from "@/lib/videos";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";


export async function generateStaticParams() {
  try {
    const categories = await listCategories();
    return categories.map((c) => ({ slug: c.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) {
    return pageMetadata({
      title: "Category not found",
      description: "This category is not available.",
      path: `/category/${slug}`,
      noIndex: true,
    });
  }
  const isPreviewEnv = process.env.VERCEL_ENV !== "production";
  return pageMetadata({
    title: category.seoTitle ?? category.name,
    description:
      category.seoDescription ??
      category.description ??
      `${category.name} adult video on Callum.`,
    path: `/category/${category.slug}`,
    noIndex: isPreviewEnv,
  });
}

async function CategoryVideos({ slug }: { slug: string }) {
  const videos = await listPublishedVideos({ categorySlug: slug, take: 24, cardsOnly: true });
  return (
    <VideoGrid
      videos={videos}
      emptyTitle="No titles in this category"
      emptyBody="This demo category has no published videos yet."
    />
  );
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();

  return (
    <div className="discovery-page-body">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Categories", path: "/categories" },
          { name: category.name, path: `/category/${category.slug}` },
        ]}
      />
      <header className="motion-fade-up section-heading" style={{ marginBottom: 28, maxWidth: 640, alignItems: "start" }}>
        <div>
          <p className="type-meta" style={{ marginBottom: 8 }}>
            Category
          </p>
          <h1 className="type-title" style={{ margin: "0 0 10px" }}>
            {category.name}
          </h1>
          {category.description ? (
            <p className="type-body" style={{ margin: 0 }}>
              {category.description}
            </p>
          ) : null}
        </div>
      </header>
      <Suspense fallback={<VideoGridSkeleton count={8} />}>
        <CategoryVideos slug={slug} />
      </Suspense>
      <div style={{ marginTop: 36 }}>
        <AdSlot placement="CATEGORY_INLINE" label="Category placement" />
      </div>
    </div>
  );
}
