import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Job logs",
  description: "Callum publishing job logs",
  path: "/admin/jobs",
  noIndex: true,
});

export default async function AdminJobsPage() {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");

  const [logs, refreshes] = await Promise.all([
    prisma.jobLog.findMany({
      take: 60,
      orderBy: { createdAt: "desc" },
      include: { importJob: true },
    }),
    prisma.sitemapRefresh.findMany({
      take: 12,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="motion-fade-up">
      <h1 className="type-title" style={{ margin: "0 0 8px" }}>
        Job logs
      </h1>
      <p className="type-body" style={{ marginBottom: 24 }}>
        Import, moderation, scheduler, and publish events. Sitemap refresh rows record catalog
        updates after a successful publish.
      </p>

      <h2 className="type-section" style={{ marginBottom: 12 }}>
        Sitemap refreshes
      </h2>
      <table className="table" style={{ marginBottom: 28 }}>
        <thead>
          <tr>
            <th>When</th>
            <th>Triggered by</th>
            <th>Published count</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {refreshes.map((r) => (
            <tr key={r.id}>
              <td>{r.createdAt.toISOString()}</td>
              <td>{r.triggeredBy}</td>
              <td>{r.videoCount}</td>
              <td>{r.note || "-"}</td>
            </tr>
          ))}
          {!refreshes.length ? (
            <tr>
              <td colSpan={4}>No sitemap refreshes yet.</td>
            </tr>
          ) : null}
        </tbody>
      </table>

      <h2 className="type-section" style={{ marginBottom: 12 }}>
        Event log
      </h2>
      <table className="table">
        <thead>
          <tr>
            <th>When</th>
            <th>Level</th>
            <th>Job</th>
            <th>Message</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id}>
              <td>{log.createdAt.toISOString()}</td>
              <td>{log.level}</td>
              <td>{log.jobType}</td>
              <td>{log.message}</td>
            </tr>
          ))}
          {!logs.length ? (
            <tr>
              <td colSpan={4}>No job events yet.</td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
