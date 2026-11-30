import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { runDueScheduledPublishes } from "@/lib/publishing";
import { assertSameOrigin } from "@/lib/request-guards";

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const originBlock = assertSameOrigin(request);
  if (originBlock) return originBlock;

  try {
    const results = await runDueScheduledPublishes(session.email);
    return NextResponse.json({
      ok: true,
      processed: results.length,
      success: results.filter((r) => r.ok).length,
      results,
    });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
