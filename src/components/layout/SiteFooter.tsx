import Link from "next/link";

export function SiteFooter() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--border)",
        background: "var(--surface)",
      }}
    >
      <div
        style={{
          maxWidth: "var(--content-max)",
          margin: "0 auto",
          padding: "28px 20px 40px",
          display: "grid",
          gap: 20,
        }}
      >
        <div>
          <div style={{ fontWeight: 600, letterSpacing: "-0.03em", marginBottom: 6 }}>
            Callum
          </div>
          <p className="type-body" style={{ margin: 0, maxWidth: 420 }}>
            Premium adult video discovery. Demo catalog content is synthetic and labeled.
            No invented engagement metrics.
          </p>
        </div>
        <nav
          aria-label="Legal"
          style={{ display: "flex", flexWrap: "wrap", gap: "12px 20px" }}
        >
          <Link href="/privacy" className="nav-link">
            Privacy
          </Link>
          <Link href="/terms" className="nav-link">
            Terms
          </Link>
          <Link href="/content-policy" className="nav-link">
            Content policy
          </Link>
          <Link href="/report" className="nav-link">
            Report content
          </Link>
          <Link href="/admin" className="nav-link">
            Admin
          </Link>
        </nav>
        <p className="type-meta" style={{ margin: 0 }}>
          Adults only. 18+ / 21+ where required by law.
        </p>
      </div>
    </footer>
  );
}
