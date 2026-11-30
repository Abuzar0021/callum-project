import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "Pre-launch privacy notice for the Callum adult discovery MVP.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="motion-fade-up" style={{ maxWidth: 720 }}>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Privacy", path: "/privacy" },
        ]}
      />
      <p className="type-meta" style={{ marginBottom: 10 }}>
        Pre-launch notice. Not legal advice. Not production-complete.
      </p>
      <h1 className="type-title" style={{ margin: "0 0 12px" }}>
        Privacy
      </h1>
      <p className="type-body">
        Callum currently collects administrator account credentials, optional report
        submissions (reason, details, email if provided), cookie-based admin sessions,
        and standard server logs needed to operate the product.
      </p>
      <h2 className="type-section" style={{ marginTop: 28 }}>
        What we do not claim yet
      </h2>
      <p className="type-body">
        There is no full retention schedule, subprocessors list, or GDPR/CCPA packet in
        this MVP. Adult browsing preferences and search queries should be treated as
        sensitive. Do not put production personal data into the demo environment.
      </p>
      <h2 className="type-section" style={{ marginTop: 28 }}>
        Age acknowledgment
      </h2>
      <p className="type-body">
        The soft 18+ gate uses sessionStorage on the device. That is not jurisdiction-grade
        age verification and does not create a durable identity record.
      </p>
      <h2 className="type-section" style={{ marginTop: 28 }}>
        Contact
      </h2>
      <p className="type-body">
        Privacy requests for this demo build should go through the project operator. A
        formal privacy contact channel ships before production launch.
      </p>
    </div>
  );
}
