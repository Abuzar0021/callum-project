import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { evaluateDemoPromotion, promoteFromDemo } from "@/lib/publishing";
import { prisma } from "@/lib/db";
import { assertSameOrigin } from "@/lib/request-guards";

const schema = z.object({
  videoId: z.string().min(1).max(80),
  sourceReviewed: z.literal(true),
  licenseReviewed: z.literal(true),
  consentReviewed: z.literal(true),
  notes: z.string().trim().min(12).max(2000),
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
      return NextResponse.json(
        {
          error:
            "Promotion requires explicit sourceReviewed, licenseReviewed, consentReviewed=true and notes.",
        },
        { status: 400 },
      );
    }

    const existing = await prisma.video.findUnique({
      where: { id: parsed.data.videoId },
      include: { source: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    const preview = evaluateDemoPromotion(existing, parsed.data);
    if (!preview.ok) {
      return NextResponse.json(
        { error: "Promotion blocked", reasons: preview.reasons, isDemo: existing.isDemo },
        { status: 409 },
      );
    }

    const result = await promoteFromDemo({
      ...parsed.data,
      actor: session.email || "admin",
    });

    return NextResponse.json({
      ok: true,
      isDemo: result.video.isDemo,
      slug: result.video.slug,
      decision: result.decision,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    if (message.startsWith("Promotion blocked:")) {
      return NextResponse.json({ error: message }, { status: 409 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
