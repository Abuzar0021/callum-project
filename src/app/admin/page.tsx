import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { pageMetadata } from "@/lib/seo";
export const dynamic = "force-dynamic";


export const metadata = pageMetadata({
  title: "Admin overview",
  description: "Callum admin overview",
  path: "/admin",
  noIndex: true,
});

export default async function AdminOverviewPage() {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");

  const [published, queued, flagged, reports, categories, imports, pendingMod] =
    await Promise.all([
      prisma.video.count({ where: { publishStatus: "PUBLISHED" } }),
      prisma.publishQueueItem.count({ where: { status: "QUEUED" } }),
      prisma.video.count({ where: { moderationStatus: "FLAGGED" } }),
      prisma.report.count({ where: { status: "open" } }),
      prisma.category.count(),
      prisma.importJob.count(),
      prisma.video.count({ where: { moderationStatus: "PENDING" } }),
    ]);

  const recentQueue = await prisma.publishQueueItem.findMany({
    take: 8,
    orderBy: { createdAt: "desc" },
    include: { video: true },
  });

  return (
    <div className="motion-fade-up">
      <h1 className="type-title" style={{ margin: "0 0 8px" }}>
        Overview
      </h1>
      <p className="type-body" style={{ marginBottom: 28 }}>
        Dense operational snapshot. Counts are live database values, not decorative KPIs.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
          gap: 12,
          marginBottom: 32,
        }}
      >
        {[
          ["Published", published],
          ["Queued", queued],
          ["Pending mod", pendingMod],
          ["Flagged", flagged],
          ["Import jobs", imports],
          ["Open reports", reports],
          ["Categories", categories],
        ].map(([label, value]) => (
          <div
            key={String(label)}
            style={{
              border: "1px solid var(--border)",
              background: "var(--surface)",
              padding: "14px 12px",
            }}
          >
            <div className="type-meta">{label}</div>
            <div style={{ fontSize: "1.5rem", letterSpacing: "-0.03em", marginTop: 6 }}>
              {value}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
        <Link href="/admin/sources" className="nav-link">
          Sources
        </Link>
        <Link href="/admin/imports" className="nav-link">
          Imports
        </Link>
        <Link href="/admin/moderation" className="nav-link">
          Moderation
        </Link>
        <Link href="/admin/jobs" className="nav-link">
          Job logs
        </Link>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <h2 className="type-section" style={{ margin: 0 }}>
          Publish queue
        </h2>
        <Link href="/admin/queue" className="nav-link">
          Open queue
        </Link>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Status</th>
            <th>Scheduled</th>
          </tr>
        </thead>
        <tbody>
          {recentQueue.map((item) => (
            <tr key={item.id}>
              <td>{item.video.title}</td>
              <td>{item.status}</td>
              <td>{item.scheduledAt ? item.scheduledAt.toISOString().slice(0, 10) : "-"}</td>
            </tr>
          ))}
          {!recentQueue.length ? (
            <tr>
              <td colSpan={3}>Queue is empty.</td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
