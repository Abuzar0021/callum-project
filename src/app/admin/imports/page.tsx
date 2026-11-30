import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ImportPanel } from "@/components/admin/ImportPanel";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Imports",
  description: "Callum CSV import queue",
  path: "/admin/imports",
  noIndex: true,
});

export default async function AdminImportsPage() {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");

  const [sources, jobs] = await Promise.all([
    prisma.source.findMany({
      where: { connectorType: { in: ["CSV", "MANUAL"] } },
      orderBy: { name: "asc" },
    }),
    prisma.importJob.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: {
        source: true,
        items: { take: 8, orderBy: { createdAt: "desc" } },
      },
    }),
  ]);

  return (
    <div className="motion-fade-up">
      <h1 className="type-title" style={{ margin: "0 0 8px" }}>
        Imports
      </h1>
      <p className="type-body" style={{ marginBottom: 24 }}>
        Manual and CSV intake with duplicate detection, SEO suggestions, and prohibited-term
        screening. Imported rows stay draft until moderation.
      </p>

      <ImportPanel
        sources={sources.map((s) => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          connectorType: s.connectorType,
          authStatus: s.authStatus,
        }))}
      />

      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <h2 className="type-section" style={{ margin: 0 }}>
          Recent jobs
        </h2>
        <Link href="/admin/jobs" className="nav-link">
          Job logs
        </Link>
      </div>

      {jobs.map((job) => (
        <div
          key={job.id}
          style={{
            border: "1px solid var(--border)",
            background: "var(--surface)",
            padding: 14,
            marginBottom: 12,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <div>
              <div style={{ fontWeight: 600 }}>
                {job.connector} · {job.status}
              </div>
              <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                {job.source?.name || "No source"} · {job.createdAt.toISOString()}
              </div>
            </div>
            <div className="type-meta">
              imported {job.importedCount} / dup {job.duplicateCount} / rej {job.rejectedCount}
            </div>
          </div>
          {job.items.length ? (
            <table className="table" style={{ marginTop: 12 }}>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>SEO title</th>
                  <th>Note</th>
                </tr>
              </thead>
              <tbody>
                {job.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.rawTitle}</td>
                    <td>{item.status}</td>
                    <td>{item.suggestedSeoTitle || "-"}</td>
                    <td>{item.message || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </div>
      ))}
      {!jobs.length ? <p className="type-meta">No import jobs yet.</p> : null}
    </div>
  );
}
