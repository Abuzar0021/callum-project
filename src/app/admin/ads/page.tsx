import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdEditor } from "@/components/admin/AdEditor";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Ads",
  description: "Manage interactive demo ads",
  path: "/admin/ads",
  noIndex: true,
});

export default async function AdminAdsPage() {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");

  const ads = await prisma.adSlot.findMany({
    orderBy: [{ placement: "asc" }, { name: "asc" }],
  });

  return (
    <div className="motion-fade-up">
      <h1 className="type-title" style={{ margin: "0 0 8px" }}>
        Interactive ads
      </h1>
      <p className="type-body" style={{ marginBottom: 24 }}>
        Demo advertising management. Content stays labeled as demo until approved Candy.ai
        assets exist. Click counts are a local measurement stub.
      </p>
      <div style={{ display: "grid", gap: 20 }}>
        {ads.map((ad) => (
          <AdEditor key={ad.id} ad={ad} />
        ))}
        {!ads.length ? <p className="type-body">No ad slots seeded yet.</p> : null}
      </div>
    </div>
  );
}
