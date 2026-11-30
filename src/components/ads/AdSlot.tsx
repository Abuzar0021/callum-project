import { prisma } from "@/lib/db";
import { InteractiveAd } from "@/components/ads/InteractiveAd";

export async function AdSlot({
  placement,
  slug,
  label = "Partner placement",
  note = "Placeholder ad slot.",
  compact = false,
}: {
  placement?: "HOME_INLINE" | "CATEGORY_INLINE" | "VIDEO_SIDEBAR" | "SEARCH_INLINE" | "WATCH_INLINE" | "GRID_PROMO";
  slug?: string;
  label?: string;
  note?: string;
  compact?: boolean;
}) {
  try {
    const ad = await prisma.adSlot.findFirst({
      where: {
        isActive: true,
        ...(slug ? { slug } : {}),
        ...(placement ? { placement } : {}),
      },
      orderBy: { updatedAt: "desc" },
    });

    if (ad && !ad.isPlaceholder) {
      return <InteractiveAd ad={ad} compact={compact} />;
    }

    if (ad?.isPlaceholder) {
      return (
        <aside className="ad-slot" aria-label={ad.name}>
          <div className="type-meta" style={{ marginBottom: 8 }}>
            {ad.name}
          </div>
          <p style={{ margin: 0 }}>{ad.notes || note}</p>
        </aside>
      );
    }
  } catch {
    // Fall through to static placeholder when DB is unavailable.
  }

  return (
    <aside className="ad-slot" aria-label={label}>
      <div className="type-meta" style={{ marginBottom: 8 }}>
        {label}
      </div>
      <p style={{ margin: 0 }}>{note}</p>
    </aside>
  );
}
