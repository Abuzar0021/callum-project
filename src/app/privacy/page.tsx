import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "Privacy stub for the Callum adult discovery MVP.",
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
      <h1 className="type-title" style={{ margin: "0 0 12px" }}>
        Privacy
      </h1>
      <p className="type-body">
        Stub policy for Milestone 1. Callum will collect account credentials for
        administrators, report submissions you choose to send, and standard server logs
        needed to operate the product.
      </p>
      <p className="type-body">
        Adult browsing preferences and search queries should be treated as sensitive.
        A full privacy notice, retention schedule, and processor list will replace this
        stub before production launch.
      </p>
    </div>
  );
}
