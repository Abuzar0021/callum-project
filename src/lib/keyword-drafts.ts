import { screenKeywordPhrase } from "@/lib/prohibited-terms";

export type DraftableKeyword = {
  id: string;
  slug: string;
  label: string;
  reviewStatus: string;
  prohibitedHit: boolean;
  isDuplicate: boolean;
};

/** Never auto-publish, fabricate media, or assert rights/consent. */
export function keywordDraftFields(keyword: DraftableKeyword) {
  if (keyword.reviewStatus !== "APPROVED") {
    throw new Error("Approve the keyword before creating an editorial draft.");
  }
  if (keyword.isDuplicate) {
    throw new Error("Use the canonical keyword, not a duplicate.");
  }
  if (keyword.prohibitedHit || screenKeywordPhrase(keyword.label).hit) {
    throw new Error("Prohibited keywords cannot become content drafts.");
  }
  const title = keyword.label.trim().replace(/\s+/g, " ");
  const safeSlug = keyword.slug.toLowerCase().trim();
  if (!title || !/^[a-z0-9-]+$/.test(safeSlug) || safeSlug.length > 100) {
    throw new Error("Invalid keyword title or slug.");
  }
  const slug = "keyword-draft-" + safeSlug;
  return {
    slug,
    title: title.slice(0, 160),
    description: null,
    seoTitle: title.slice(0, 70),
    seoDescription: null,
    canonicalPath: "/video/" + slug,
    publishStatus: "DRAFT" as const,
    moderationStatus: "PENDING" as const,
    rightsStatus: "UNKNOWN" as const,
    ageVerifiedClaim: false,
    consentDocumented: false,
    isDemo: true,
  };
}
