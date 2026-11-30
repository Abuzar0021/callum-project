import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const schema = z.object({
  slug: z.string().min(1),
  selection: z.string().optional(),
  trackingUrl: z.string().url().nullable().optional(),
});

export async function POST(request: Request) {
  try {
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

    // Measurement stub only. Does not call partner networks.
    return NextResponse.json({
      ok: true,
      clickCount: updated.clickCount,
      selection: parsed.data.selection ?? null,
      trackingUrl: parsed.data.trackingUrl ?? ad.trackingUrl ?? null,
      stub: true,
    });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
