import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Content policy",
  description:
    "Content, age, consent, reporting, and takedown policy for Callum (pre-launch).",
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
      <p className="type-meta" style={{ marginBottom: 10 }}>
        Operational policy for the MVP. Not a complete legal compliance program.
      </p>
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
        publish. The product stores these as metadata gates. They are workflow controls,
        not legal certification. Jurisdiction-grade AV is still a production blocker.
      </p>
      <h2 className="type-section" style={{ marginTop: 28 }}>
        Publishing gates
      </h2>
      <p className="type-body">
        Titles cannot go live without moderation approval and eligibility checks (rights,
        age/consent claims, SEO fields, and connector authorization when required).
      </p>
      <h2 className="type-section" style={{ marginTop: 28 }}>
        Reporting and takedown
      </h2>
      <p className="type-body">
        Use the{" "}
        <Link href="/report" className="nav-link">
          report form
        </Link>{" "}
        to flag illegal, non-consensual, mislabeled, or rights-infringing material. Staff
        can remove items and log disputes. A formal DMCA / notice channel will be documented
        before launch. For CSAM, also contact local authorities and NCMEC CyberTipline.
      </p>
      <h2 className="type-section" style={{ marginTop: 28 }}>
        Sources
      </h2>
      <p className="type-body">
        Callum does not scrape protected sources. Demo content is synthetic and labeled.
        CSV/manual connectors are demo-authorized. Reddit remains a stub pending commercial
        authorization. Candy.ai creatives remain demo placeholders until approved assets
        exist.
      </p>
    </div>
  );
}
