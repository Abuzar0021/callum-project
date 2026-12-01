import { describe, expect, it } from "vitest";
import { keywordDraftFields } from "@/lib/keyword-drafts";

const approved = {
  id: "kw-1", slug: "editorial-adult-video-us",
  label: "Editorial adult video", reviewStatus: "APPROVED",
  prohibitedHit: false, isDuplicate: false,
};
describe("keyword draft workflow guards", () => {
  it("creates only an unapproved, unlicensed, unpublished draft", () => {
    const draft = keywordDraftFields(approved);
    expect(draft.slug).toBe("keyword-draft-editorial-adult-video-us");
    expect(draft.publishStatus).toBe("DRAFT");
    expect(draft.moderationStatus).toBe("PENDING");
    expect(draft.rightsStatus).toBe("UNKNOWN");
    expect(draft.isDemo).toBe(true);
    expect(draft.ageVerifiedClaim).toBe(false);
    expect(draft.consentDocumented).toBe(false);
    expect(draft.seoDescription).toBeNull();
  });
  it("rejects unapproved, duplicate and prohibited keywords", () => {
    expect(() => keywordDraftFields({...approved, reviewStatus:"PENDING"})).toThrow(/Approve/);
    expect(() => keywordDraftFields({...approved, isDuplicate:true})).toThrow(/canonical/);
    expect(() => keywordDraftFields({...approved, prohibitedHit:true})).toThrow(/Prohibited/);
    expect(() => keywordDraftFields({...approved, label:"underage content"})).toThrow(/Prohibited/);
  });
});
