import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { evaluatePublishEligibility } from "@/lib/publishing";
import { PublishActions } from "@/components/admin/PublishActions";
import { ScheduleRunner } from "@/components/admin/ScheduleRunner";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Publish queue",
  description: "Callum publishing queue",
  path: "/admin/queue",
  noIndex: true,
});

export default async function AdminQueuePage() {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");

  const items = await prisma.publishQueueItem.findMany({
    orderBy: [{ status: "asc" }, { scheduledAt: "asc" }],
    include: { video: { include: { source: true } } },
  });

  return (
    <div className="motion-fade-up">
      <h1 className="type-title" style={{ margin: "0 0 8px" }}>
        Publish queue
      </h1>
      <p className="type-body" style={{ marginBottom: 16 }}>
        Gated publish path. Items only go live when moderation is APPROVED and eligibility checks
        pass. Scheduled items wait until due, then the runner or Publish action applies them.
      </p>
      <ScheduleRunner />
      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Moderation</th>
            <th>Eligibility</th>
            <th>Scheduled</th>
            <th>Queue</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const live = evaluatePublishEligibility(item.video);
            const due =
              !item.scheduledAt || item.scheduledAt.getTime() <= Date.now();
            return (
              <tr key={item.id}>
                <td>
                  <div>{item.video.title}</div>
                  <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                    {item.video.slug}
                  </div>
                  <Link href={"/admin/video/" + encodeURIComponent(item.video.id) + "/edit"}
                    className="type-meta">Edit content &amp; SEO</Link>
                </td>
                <td>
                  {item.video.moderationStatus}
                  <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                    gate {item.moderationApproved ? "ok" : "closed"}
                  </div>
                </td>
                <td>
                  {live.ok ? "Ready" : "Blocked"}
                  <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                    {item.eligibilityNotes || live.reasons[0] || "Eligible."}
                  </div>
                </td>
                <td>
                  {item.scheduledAt ? item.scheduledAt.toISOString() : "Immediate"}
                  {!due && item.status === "QUEUED" ? (
                    <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                      waiting
                    </div>
                  ) : null}
                </td>
                <td>{item.status}</td>
                <td>
                  <PublishActions
                    queueItemId={item.id}
                    videoId={item.videoId}
                    canPublish={
                      item.status !== "PUBLISHED" &&
                      item.video.publishStatus !== "PUBLISHED" &&
                      due &&
                      live.ok
                    }
                    canUnpublish={
                      item.video.publishStatus === "PUBLISHED" || item.status === "PUBLISHED"
                    }
                  />
                </td>
              </tr>
            );
          })}
          {!items.length ? (
            <tr>
              <td colSpan={6}>No queue items.</td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
