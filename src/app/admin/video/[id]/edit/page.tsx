import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { VideoContentEditor } from "@/components/admin/VideoContentEditor";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata({
  title: "Edit editorial content",
  description: "Review original video copy, media and SEO metadata.",
  path: "/admin/video/edit",
  noIndex: true,
});

export default async function VideoEditPage({
  params,
}: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");
  const { id } = await params;
  const video = await prisma.video.findUnique({
    where: { id },
    include: { categories: true },
  });
  if (!video) notFound();
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="motion-fade-up" style={{ display: "grid", gap: 16 }}>
      <Link href="/admin/keywords" className="type-meta">← Keyword intelligence</Link>
      <h1 className="type-title" style={{ margin: 0 }}>Edit content &amp; SEO</h1>
      <VideoContentEditor
        videoId={video.id}
        slug={video.slug}
        isDemo={video.isDemo}
        isPublished={video.publishStatus === "PUBLISHED"}
        categories={categories}
        initial={{
          title: video.title,
          description: video.description || "",
          seoTitle: video.seoTitle || "",
          seoDescription: video.seoDescription || "",
          thumbnailUrl: video.thumbnailUrl || "",
          posterUrl: video.posterUrl || "",
          streamUrl: video.streamUrl || "",
          categoryId: video.categories[0]?.categoryId || "",
        }}
      />
    </div>
  );
}
