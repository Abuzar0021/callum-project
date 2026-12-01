import Link from "next/link";
import { BrandMark } from "@/components/layout/BrandMark";
import { provisionalBrand } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <div className="site-footer-lockup">
            <BrandMark size={36} />
            <div>
              <div className="site-footer-name">{provisionalBrand.workingName}</div>
              <p className="type-meta" style={{ margin: 0, textTransform: "none", letterSpacing: "0.02em" }}>
                Adult video discovery
              </p>
            </div>
          </div>
          <p className="type-body" style={{ margin: 0, maxWidth: 420 }}>
            Sample catalog for preview. Working titles open real detail pages with verified
            sources. DEMO cards are imagery only.
          </p>
        </div>
        <nav aria-label="Legal" className="site-footer-nav">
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
        <p className="type-meta site-footer-preview-note" style={{ margin: 0 }}>
          Adults only · 18+ / 21+ where required.{" "}
          <span className="preview-chip">Preview</span> Working name is provisional — not
          approved for production branding or domain use.
        </p>
      </div>
    </footer>
  );
}
