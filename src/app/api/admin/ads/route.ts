import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

const schema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  partnerName: z.string().optional(),
  headline: z.string().optional(),
  body: z.string().optional(),
  expandBody: z.string().optional(),
  ctaLabel: z.string().optional(),
  clickUrl: z.string().optional(),
  trackingUrl: z.string().optional(),
  notes: z.string().optional(),
  isActive: z.boolean(),
  isDemo: z.boolean(),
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

    const data = parsed.data;
    const updated = await prisma.adSlot.update({
      where: { id: data.id },
      data: {
        name: data.name,
        partnerName: data.partnerName || null,
        headline: data.headline || null,
        body: data.body || null,
        expandBody: data.expandBody || null,
        ctaLabel: data.ctaLabel || null,
        clickUrl: data.clickUrl || null,
        trackingUrl: data.trackingUrl || null,
        notes: data.notes || null,
        isActive: data.isActive,
        isDemo: data.isDemo,
        isPlaceholder: false,
      },
    });

    return NextResponse.json({ ok: true, id: updated.id });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
