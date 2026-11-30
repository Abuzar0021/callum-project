import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PublishActions } from "@/components/admin/PublishActions";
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
    include: { video: true },
  });

  return (
    <div className="motion-fade-up">
      <h1 className="type-title" style={{ margin: "0 0 8px" }}>
        Publish queue
      </h1>
      <p className="type-body" style={{ marginBottom: 24 }}>
        Basic publish path for Milestone 1. Publish moves the video to the public catalog
        when rights and moderation allow.
      </p>
      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Moderation</th>
            <th>Rights</th>
            <th>Queue</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <div>{item.video.title}</div>
                <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                  {item.video.slug}
                </div>
              </td>
              <td>{item.video.moderationStatus}</td>
              <td>{item.video.rightsStatus}</td>
              <td>{item.status}</td>
              <td>
                <PublishActions queueItemId={item.id} disabled={item.status === "PUBLISHED"} />
              </td>
            </tr>
          ))}
          {!items.length ? (
            <tr>
              <td colSpan={5}>No queue items.</td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
