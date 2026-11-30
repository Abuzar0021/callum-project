import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { sanitizeHttpUrl } from "@/lib/urls";

const schema = z.object({
  slug: z.string().min(1),
  selection: z.string().optional(),
  trackingUrl: z.string().nullable().optional(),
});

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    const limited = rateLimit({
      key: `ads-click:${ip}`,
      limit: 60,
      windowMs: 10 * 60 * 1000,
    });
    if (!limited.ok) {
      return NextResponse.json(
        { error: "Too many click events." },
        {
          status: 429,
          headers: { "Retry-After": String(limited.retryAfterSec) },
        },
      );
    }

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid click payload" }, { status: 400 });
    }

    const ad = await prisma.adSlot.findUnique({ where: { slug: parsed.data.slug } });
    if (!ad || !ad.isActive) {
      return NextResponse.json({ error: "Ad not found" }, { status: 404 });
    }

    const updated = await prisma.adSlot.update({
      where: { id: ad.id },
      data: { clickCount: { increment: 1 } },
    });

    const trackingUrl =
      sanitizeHttpUrl(parsed.data.trackingUrl) || sanitizeHttpUrl(ad.trackingUrl);

    // Measurement stub only. Does not call partner networks.
    return NextResponse.json({
      ok: true,
      clickCount: updated.clickCount,
      selection: parsed.data.selection ?? null,
      trackingUrl,
      stub: true,
    });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
