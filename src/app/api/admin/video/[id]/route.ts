import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { assertSameOrigin } from "@/lib/request-guards";
import { videoContentEditSchema } from "@/lib/admin-video-edit";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const blocked = assertSameOrigin(request);
  if (blocked) return blocked;
  const { id } = await params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid content ID" }, { status: 400 });
  }

  const raw = await request.json().catch(() => null);
  const parsed = videoContentEditSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid content, SEO or media fields", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const previous = await prisma.video.findUnique({ where: { id } });
    if (!previous) return NextResponse.json({ error: "Content not found" }, { status: 404 });
    if (previous.publishStatus === "PUBLISHED") {
      return NextResponse.json(
        { error: "Unpublish this title before editing public content." },
        { status: 409 },
      );
    }

    const input = parsed.data;
    if (input.categoryId) {
      const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
      if (!category) return NextResponse.json({ error: "Category not found" }, { status: 400 });
    }
    const video = await prisma.$transaction(async (tx) => {
      const updated = await tx.video.update({
        where: { id },
        data: {
          title: input.title,
          description: input.description || null,
          seoTitle: input.seoTitle || null,
          seoDescription: input.seoDescription || null,
          thumbnailUrl: input.thumbnailUrl || null,
          posterUrl: input.posterUrl || null,
          streamUrl: input.streamUrl || null,
          // Editorial changes invalidate prior review and any queued eligibility.
          moderationStatus: "PENDING",
          publishStatus: "DRAFT",
        },
        select: { id: true, slug: true, publishStatus: true, moderationStatus: true },
      });
      await tx.videoCategory.deleteMany({ where: { videoId: id } });
      if (input.categoryId) {
        await tx.videoCategory.create({
          data: { videoId: id, categoryId: input.categoryId },
        });
      }
      await tx.publishQueueItem.updateMany({
        where: { videoId: id, status: "QUEUED" },
        data: {
          status: "DRAFT",
          moderationApproved: false,
          eligibilityPassed: false,
          eligibilityNotes: "Editorial fields changed; moderation must be repeated.",
        },
      });
      return updated;
    });
    return NextResponse.json({
      ok: true,
      video,
      message: "Draft saved. Moderation must be repeated before publishing.",
    });
  } catch {
    return NextResponse.json({ error: "Could not save content" }, { status: 500 });
  }
}
