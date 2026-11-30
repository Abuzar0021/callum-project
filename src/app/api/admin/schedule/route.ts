import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { runDueScheduledPublishes } from "@/lib/publishing";

export async function POST() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
