import { provisionalBrand } from "@/lib/brand";

export function ProvisionalBanner() {
  return (
    <aside className="provisional-banner" role="note" aria-label="Provisional branding notice">
      <span className="provisional-banner-mark" aria-hidden />
      <p>
        <strong>{provisionalBrand.workingName}</strong> is a provisional preview name —
        not approved for production branding or domain use.
      </p>
    </aside>
  );
}
