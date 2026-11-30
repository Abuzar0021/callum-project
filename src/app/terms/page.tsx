import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms",
  description: "Terms of use stub for the Callum adult discovery MVP.",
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
      <h1 className="type-title" style={{ margin: "0 0 12px" }}>
        Terms of use
      </h1>
      <p className="type-body">
        Stub terms for Milestone 1. You must be a legal adult in your jurisdiction
        (18+ or 21+ where required) to use Callum.
      </p>
      <p className="type-body">
        Demo catalog entries are synthetic. Do not treat them as real listings, rights
        grants, or performance claims. Full terms, acceptable use, and liability language
        will ship before production.
      </p>
    </div>
  );
}
