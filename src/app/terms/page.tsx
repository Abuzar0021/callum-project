import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms",
  description: "Pre-launch terms of use for the Callum adult discovery MVP.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="motion-fade-up" style={{ maxWidth: 720 }}>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Terms", path: "/terms" },
        ]}
      />
      <p className="type-meta" style={{ marginBottom: 10 }}>
        Pre-launch terms. Not legal advice. Not production-complete.
      </p>
      <h1 className="type-title" style={{ margin: "0 0 12px" }}>
        Terms of use
      </h1>
      <p className="type-body">
        You must be a legal adult in your jurisdiction (18+ or 21+ where required) to use
        Callum. By continuing past the soft age gate you confirm that requirement for this
        demo. Jurisdictions with mandated age-verification laws need additional controls
        before production traffic.
      </p>
      <h2 className="type-section" style={{ marginTop: 28 }}>
        Demo catalog
      </h2>
      <p className="type-body">
        Demo catalog entries are synthetic and labeled. Do not treat them as real listings,
        rights grants, engagement metrics, or performance claims.
      </p>
      <h2 className="type-section" style={{ marginTop: 28 }}>
        Acceptable use
      </h2>
      <p className="type-body">
        No CSAM, no non-consensual material, no scraping protected sources through Callum
        tooling, and no attempts to bypass admin or publish gates. Full liability and
        indemnity language will replace this notice before production.
      </p>
    </div>
  );
}
