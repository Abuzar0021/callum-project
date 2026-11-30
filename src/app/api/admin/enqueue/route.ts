import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { enqueueForPublish } from "@/lib/publishing";
import { assertSameOrigin } from "@/lib/request-guards";

const schema = z.object({
  videoId: z.string().min(1),
  scheduledAt: z.string().datetime().nullable().optional(),
  notes: z.string().max(2000).optional(),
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

    const result = await enqueueForPublish({
      videoId: parsed.data.videoId,
      scheduledAt: parsed.data.scheduledAt
        ? new Date(parsed.data.scheduledAt)
        : null,
      createdBy: session.id,
      notes: parsed.data.notes,
    });

    return NextResponse.json({
      ok: true,
      queueItemId: result.item.id,
      eligibility: result.eligibility,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
