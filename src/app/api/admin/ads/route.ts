import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { assertSameOrigin } from "@/lib/request-guards";
import { sanitizeHttpUrl } from "@/lib/urls";

const optionalHttpUrl = z
  .string()
  .optional()
  .transform((v) => (v && v.trim() ? v.trim() : ""))
  .refine((v) => v === "" || /^https?:\/\//i.test(v), {
    message: "URL must be http(s)",
  });

const schema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  partnerName: z.string().optional(),
  headline: z.string().optional(),
  body: z.string().optional(),
  expandBody: z.string().optional(),
  ctaLabel: z.string().optional(),
  clickUrl: optionalHttpUrl,
  trackingUrl: optionalHttpUrl,
  notes: z.string().optional(),
  isActive: z.boolean(),
  isDemo: z.boolean(),
});

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const originBlock = assertSameOrigin(request);
  if (originBlock) return originBlock;

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const data = parsed.data;
    const clickUrl = sanitizeHttpUrl(data.clickUrl);
    const trackingUrl = sanitizeHttpUrl(data.trackingUrl);

    const updated = await prisma.adSlot.update({
      where: { id: data.id },
      data: {
        name: data.name,
        partnerName: data.partnerName || null,
        headline: data.headline || null,
        body: data.body || null,
        expandBody: data.expandBody || null,
        ctaLabel: data.ctaLabel || null,
        clickUrl,
        trackingUrl,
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
