import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { ReportForm } from "@/components/report/ReportForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Report content",
  description: "Report illegal, non-consensual, or rights-infringing content on Callum.",
  path: "/report",
  noIndex: true,
});

type Props = { searchParams: Promise<{ video?: string }> };

export default async function ReportPage({ searchParams }: Props) {
  const sp = await searchParams;
  return (
    <div className="motion-fade-up" style={{ maxWidth: 640 }}>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Report", path: "/report" },
        ]}
      />
      <h1 className="type-title" style={{ margin: "0 0 10px" }}>
        Report content
      </h1>
      <p className="type-body" style={{ marginBottom: 24 }}>
        Tell us what is wrong. Reports are reviewed by staff. For imminent harm or CSAM,
        contact local authorities and NCMEC CyberTipline as well.
      </p>
      <ReportForm defaultVideoSlug={sp.video} />
    </div>
  );
}
