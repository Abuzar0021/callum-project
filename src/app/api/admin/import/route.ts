import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { runCsvImport } from "@/lib/publishing";
import { assertSameOrigin } from "@/lib/request-guards";

const schema = z.object({
  csv: z.string().min(1).max(200_000),
  sourceId: z.string().optional(),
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

    const job = await runCsvImport({
      csv: parsed.data.csv,
      sourceId: parsed.data.sourceId,
      createdBy: session.id,
    });

    return NextResponse.json({
      ok: true,
      job: {
        id: job.id,
        status: job.status,
        itemCount: job.itemCount,
        importedCount: job.importedCount,
        duplicateCount: job.duplicateCount,
        rejectedCount: job.rejectedCount,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
