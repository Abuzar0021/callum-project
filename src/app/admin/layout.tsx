import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { AdminSignOut } from "@/components/admin/AdminSignOut";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();

  if (!session) {
    return <>{children}</>;
  }

  return (
    <div className="admin-shell">
      <aside className="admin-nav">
        <div style={{ fontWeight: 600, letterSpacing: "-0.03em", marginBottom: 18 }}>
          Callum Admin
        </div>
        <nav style={{ display: "grid", gap: 8 }}>
          <Link href="/admin" className="nav-link">
            Overview
          </Link>
          <Link href="/admin/queue" className="nav-link">
            Publish queue
          </Link>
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
          <Link href="/admin/ads" className="nav-link">
            Ads
          </Link>
          <Link href="/admin/keywords" className="nav-link">
            Keywords
          </Link>
          <Link href="/" className="nav-link">
            Public site
          </Link>
        </nav>
        <div style={{ marginTop: 28 }}>
          <AdminSignOut />
        </div>
        <p className="type-meta" style={{ marginTop: 24 }}>
          {session.email}
        </p>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
