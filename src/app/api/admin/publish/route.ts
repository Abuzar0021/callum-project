import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

const schema = z.object({
  queueItemId: z.string().min(1),
});

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const item = await prisma.publishQueueItem.findUnique({
      where: { id: parsed.data.queueItemId },
      include: { video: true },
    });
    if (!item) {
      return NextResponse.json({ error: "Queue item not found" }, { status: 404 });
    }

    if (
      item.video.moderationStatus === "REMOVED" ||
      item.video.rightsStatus === "TAKEDOWN" ||
      item.video.rightsStatus === "DISPUTED"
    ) {
      return NextResponse.json(
        { error: "Cannot publish while moderation or rights block the title" },
        { status: 409 },
      );
    }

    const now = new Date();
    await prisma.$transaction([
      prisma.video.update({
        where: { id: item.videoId },
        data: {
          publishStatus: "PUBLISHED",
          moderationStatus:
            item.video.moderationStatus === "PENDING"
              ? "APPROVED"
              : item.video.moderationStatus,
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
        },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
