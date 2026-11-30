import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { reportSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid report payload" },
        { status: 400 },
      );
    }

    const { videoSlug, reason, details, reporterEmail } = parsed.data;
    let videoId: string | undefined;
    if (videoSlug) {
      const video = await prisma.video.findUnique({ where: { slug: videoSlug } });
      videoId = video?.id;
    }

    await prisma.report.create({
      data: {
        videoId,
        reason,
        details: details || null,
        reporterEmail: reporterEmail || null,
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
