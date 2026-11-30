import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { evaluatePublishEligibility, writeJobLog } from "@/lib/publishing";
import { assertSameOrigin } from "@/lib/request-guards";

const schema = z
  .object({
    videoId: z.string().min(1),
    moderationStatus: z.enum(["PENDING", "APPROVED", "FLAGGED", "REMOVED"]).optional(),
    rightsStatus: z
      .enum(["UNKNOWN", "CLEARED", "LICENSED", "DISPUTED", "TAKEDOWN"])
      .optional(),
    ageVerifiedClaim: z.boolean().optional(),
    consentDocumented: z.boolean().optional(),
    rightsNotes: z.string().max(2000).optional(),
    seoTitle: z.string().max(70).optional(),
    seoDescription: z.string().max(170).optional(),
  })
  .refine(
    (data) =>
      data.moderationStatus !== undefined ||
      data.rightsStatus !== undefined ||
      data.ageVerifiedClaim !== undefined ||
      data.consentDocumented !== undefined ||
      data.seoTitle !== undefined ||
      data.seoDescription !== undefined ||
      data.rightsNotes !== undefined,
    { message: "No updates provided" },
  );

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

    const existing = await prisma.video.findUnique({
      where: { id: parsed.data.videoId },
      include: { source: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    // Rights, age, and consent are independent of moderation status. Callers must
    // set them explicitly; Approve alone never invents clearance or consent claims.
    const video = await prisma.video.update({
      where: { id: parsed.data.videoId },
      data: {
        moderationStatus: parsed.data.moderationStatus,
        rightsStatus: parsed.data.rightsStatus,
        ageVerifiedClaim: parsed.data.ageVerifiedClaim,
        consentDocumented: parsed.data.consentDocumented,
        rightsNotes: parsed.data.rightsNotes,
        seoTitle: parsed.data.seoTitle,
        seoDescription: parsed.data.seoDescription,
      },
      include: { source: true },
    });

    const eligibility = evaluatePublishEligibility(video);

    await prisma.publishQueueItem.updateMany({
      where: { videoId: video.id, status: "QUEUED" },
      data: {
        moderationApproved: video.moderationStatus === "APPROVED",
        eligibilityPassed: eligibility.ok,
        eligibilityNotes: eligibility.reasons.join(" ") || "Eligible.",
      },
    });

    await writeJobLog({
      jobType: "moderation.update",
      message: `Review update for ${video.slug}: moderation=${video.moderationStatus} rights=${video.rightsStatus} age=${video.ageVerifiedClaim} consent=${video.consentDocumented} eligibility=${eligibility.ok}`,
      meta: { videoId: video.id, reasons: eligibility.reasons },
    });

    return NextResponse.json({ ok: true, eligibility });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
