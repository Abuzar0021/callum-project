import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { listConnectorSources, redditConnectorStubNote } from "@/lib/publishing";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Sources",
  description: "Callum content source connectors",
  path: "/admin/sources",
  noIndex: true,
});

export default async function AdminSourcesPage() {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");

  const sources = await listConnectorSources();

  return (
    <div className="motion-fade-up">
      <h1 className="type-title" style={{ margin: "0 0 8px" }}>
        Sources
      </h1>
      <p className="type-body" style={{ marginBottom: 16 }}>
        Authorized connectors only. Demo sources are labeled. Protected sites are never scraped.
      </p>
      <p className="type-meta" style={{ marginBottom: 24, maxWidth: 720 }}>
        {redditConnectorStubNote()}
      </p>
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Connector</th>
            <th>Auth</th>
            <th>Demo</th>
            <th>Videos</th>
            <th>Imports</th>
          </tr>
        </thead>
        <tbody>
          {sources.map((s) => (
            <tr key={s.id}>
              <td>
                <div>{s.name}</div>
                <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
                  {s.slug}
                </div>
                {s.notes ? (
                  <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0, marginTop: 4 }}>
                    {s.notes}
                  </div>
                ) : null}
              </td>
              <td>{s.connectorType}</td>
              <td>{s.authStatus}</td>
              <td>{s.isDemo ? "Yes" : "No"}</td>
              <td>{s._count.videos}</td>
              <td>{s._count.importJobs}</td>
            </tr>
          ))}
          {!sources.length ? (
            <tr>
              <td colSpan={6}>No sources seeded yet.</td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
