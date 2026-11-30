import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { reportSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    const limited = rateLimit({
      key: `report:${ip}`,
      limit: 8,
      windowMs: 60 * 60 * 1000,
    });
    if (!limited.ok) {
      return NextResponse.json(
        { error: "Too many reports from this network. Try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(limited.retryAfterSec) },
        },
      );
    }

    const body = await request.json();
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid report payload" }, { status: 400 });
    }

    const { videoSlug, reason, details, reporterEmail } = parsed.data;
    let videoId: string | undefined;
    if (videoSlug) {
      const video = await prisma.video.findUnique({ where: { slug: videoSlug } });
      videoId = video?.id;
    }

    const report = await prisma.report.create({
      data: {
        videoId,
        reason,
        details: details || null,
        reporterEmail: reporterEmail || null,
      },
    });

    return NextResponse.json({ ok: true, id: report.id });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
