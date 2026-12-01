import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { evaluatePublishEligibility } from "@/lib/publishing";
import { EnqueueActions } from "@/components/admin/EnqueueActions";
import { ModerationActions } from "@/components/admin/ModerationActions";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Moderation",
  description: "Callum moderation gates",
  path: "/admin/moderation",
  noIndex: true,
});

export default async function AdminModerationPage() {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");

  const videos = await prisma.video.findMany({
    where: {
      OR: [
        { moderationStatus: { in: ["PENDING", "FLAGGED"] } },
        { publishStatus: { in: ["DRAFT", "QUEUED"] } },
      ],
    },
    include: { source: true },
    orderBy: [{ moderationStatus: "asc" }, { updatedAt: "desc" }],
    take: 40,
  });

  return (
    <div className="motion-fade-up">
      <h1 className="type-title" style={{ margin: "0 0 8px" }}>
        Moderation
      </h1>
      <p className="type-body" style={{ marginBottom: 24 }}>
        Rights, age, and consent are reviewed separately from moderation status. Approve never
        auto-clears rights or invents consent claims. Publish still requires both eligibility and
        moderation approval.
      </p>
      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Moderation</th>
            <th>Rights</th>
            <th>Eligibility</th>
            <th>Actions</th>
            <th>Queue</th>
          </tr>
        </thead>
        <tbody>
          {videos.map((video) => {
            const eligibility = evaluatePublishEligibility(video);
            return (
              <tr key={video.id}>
                <td>
                  <div>{video.title}</div>
                  <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                    {video.slug} · {video.source?.name || "No source"}
                    {video.isDemo ? " · demo" : ""}
                  </div>
                  <Link href={"/admin/video/" + encodeURIComponent(video.id) + "/edit"}
                    className="type-meta">Edit content &amp; SEO</Link>
                </td>
                <td>{video.moderationStatus}</td>
                <td>
                  {video.rightsStatus}
                  <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                    age {video.ageVerifiedClaim ? "yes" : "no"} · consent{" "}
                    {video.consentDocumented ? "yes" : "no"}
                  </div>
                </td>
                <td>
                  {eligibility.ok ? "Ready" : "Blocked"}
                  {!eligibility.ok ? (
                    <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                      {eligibility.reasons[0]}
                    </div>
                  ) : null}
                </td>
                <td>
                  <ModerationActions
                    videoId={video.id}
                    seoTitle={video.seoTitle}
                    seoDescription={video.seoDescription}
                    initialRightsStatus={video.rightsStatus}
                    initialAgeVerifiedClaim={video.ageVerifiedClaim}
                    initialConsentDocumented={video.consentDocumented}
                  />
                </td>
                <td>
                  {video.moderationStatus === "APPROVED" ? (
                    <EnqueueActions videoId={video.id} />
                  ) : (
                    <span className="type-meta">Approve first</span>
                  )}
                </td>
              </tr>
            );
          })}
          {!videos.length ? (
            <tr>
              <td colSpan={6}>No drafts or pending moderation items.</td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
