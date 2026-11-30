import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { publishQueueItem } from "@/lib/publishing";
import { assertSameOrigin } from "@/lib/request-guards";

const schema = z.object({
  queueItemId: z.string().min(1),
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

    const result = await publishQueueItem(parsed.data.queueItemId, session.email);
    return NextResponse.json({ ok: true, already: result.already });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    const status =
      message.startsWith("Publish blocked") || message.startsWith("Scheduled for")
        ? 409
        : message.includes("not found")
          ? 404
          : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
