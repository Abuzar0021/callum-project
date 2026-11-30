import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Content policy",
  description:
    "Content, age, consent, reporting, and takedown policy stub for Callum.",
  path: "/content-policy",
});

export default function ContentPolicyPage() {
  return (
    <div className="motion-fade-up" style={{ maxWidth: 720 }}>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Content policy", path: "/content-policy" },
        ]}
      />
      <h1 className="type-title" style={{ margin: "0 0 12px" }}>
        Content policy
      </h1>
      <p className="type-body">
        Callum is an adult discovery product for legal adult content only. Child sexual
        abuse material is strictly prohibited. Content involving minors or anyone who
        cannot consent is banned and will be reported to the appropriate authorities.
      </p>
      <h2 className="type-section" style={{ marginTop: 28 }}>
        Age and consent
      </h2>
      <p className="type-body">
        Catalog entries must document age verification claims and consent records before
        publish. Milestone 1 stores these as metadata fields on each video. Production
        workflows will require stronger evidence checks.
      </p>
      <h2 className="type-section" style={{ marginTop: 28 }}>
        Reporting and takedown
      </h2>
      <p className="type-body">
        Use the report form to flag illegal, non-consensual, mislabeled, or rights-infringing
        material. Staff can move items to removed status and log rights disputes. A formal
        DMCA / notice channel will be documented before launch.
      </p>
      <h2 className="type-section" style={{ marginTop: 28 }}>
        Sources
      </h2>
      <p className="type-body">
        Callum does not scrape protected sources for this MVP. Demo content is synthetic
        and labeled. Partner connectors arrive in later milestones.
      </p>
    </div>
  );
}
