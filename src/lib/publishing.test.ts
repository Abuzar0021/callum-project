import { describe, expect, it } from "vitest";
import {
  contentHashFor,
  evaluateDemoPromotion,
  evaluatePublishEligibility,
  isDemoFixtureMedia,
  parsePublishCsv,
  suggestSeo,
} from "@/lib/publishing";

describe("publishing helpers", () => {
  it("parses CSV with header and screens rows", () => {
    const rows = parsePublishCsv(
      "title,description,external_id,category\nHarbor Study,A draft,ext-1,editorial\n,skip me,,\n",
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].title).toBe("Harbor Study");
    expect(rows[0].externalId).toBe("ext-1");
  });

  it("suggests truncated SEO fields", () => {
    const seo = suggestSeo("Amber Room Study", "Soft interior light.");
    expect(seo.seoTitle).toContain("Callum");
    expect(seo.seoTitle.length).toBeLessThanOrEqual(60);
    expect(seo.seoDescription.length).toBeLessThanOrEqual(155);
  });

  it("hashes content stably", () => {
    const a = contentHashFor({ title: "Harbor", externalId: "x1", description: "d" });
    const b = contentHashFor({ title: "Harbor", externalId: "x1", description: "d" });
    const c = contentHashFor({ title: "Harbor", externalId: "x2", description: "d" });
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });

  it("blocks publish without moderation and rights", () => {
    const blocked = evaluatePublishEligibility({
      title: "Harbor Study",
      moderationStatus: "PENDING",
      rightsStatus: "UNKNOWN",
      ageVerifiedClaim: false,
      consentDocumented: false,
      seoTitle: null,
      seoDescription: null,
      source: null,
    });
    expect(blocked.ok).toBe(false);
    expect(blocked.reasons.length).toBeGreaterThan(2);

    const ok = evaluatePublishEligibility({
      title: "Harbor Study",
      moderationStatus: "APPROVED",
      rightsStatus: "CLEARED",
      ageVerifiedClaim: true,
      consentDocumented: true,
      seoTitle: "Harbor Study | Callum",
      seoDescription: "Demo description.",
      streamUrl: "/media/demo/clips/amber-room.mp4",
      source: {
        isTrusted: true,
        authStatus: "AUTHORIZED",
        requiresCommercialAuth: false,
      },
    });
    expect(ok.ok).toBe(true);
  });

  it("blocks publishing without real video media even after rights and editorial approval", () => {
    const candidate = evaluatePublishEligibility({
      title: "Harbor Study",
      moderationStatus: "APPROVED",
      rightsStatus: "LICENSED",
      ageVerifiedClaim: true,
      consentDocumented: true,
      seoTitle: "Harbor Study",
      seoDescription: "Editorial notes",
      streamUrl: null,
    });
    expect(candidate.ok).toBe(false);
    expect(candidate.reasons.some((reason) => reason.includes("media URL"))).toBe(true);
  });

  it("blocks commercial connectors without authorization", () => {
    const result = evaluatePublishEligibility({
      title: "Harbor Study",
      moderationStatus: "APPROVED",
      rightsStatus: "CLEARED",
      ageVerifiedClaim: true,
      consentDocumented: true,
      seoTitle: "Harbor Study | Callum",
      seoDescription: "Demo description.",
      streamUrl: "/media/demo/clips/amber-room.mp4",
      source: {
        isTrusted: false,
        authStatus: "PENDING_COMMERCIAL",
        requiresCommercialAuth: true,
      },
    });
    expect(result.ok).toBe(false);
    expect(result.reasons.some((r) => r.includes("commercial authorization"))).toBe(true);
  });

  it("detects demo fixture media paths", () => {
    expect(isDemoFixtureMedia("/media/demo/clips/amber-room.mp4")).toBe(true);
    expect(isDemoFixtureMedia("/media/demo/amber-room.svg")).toBe(true);
    expect(isDemoFixtureMedia("https://cdn.example.org/licensed/clip.mp4")).toBe(false);
  });

  it("never promotes CSV/demo fixture media even with rights attestation", () => {
    const blocked = evaluateDemoPromotion(
      {
        isDemo: true,
        title: "Harbor Study Draft",
        moderationStatus: "APPROVED",
        rightsStatus: "CLEARED",
        ageVerifiedClaim: true,
        consentDocumented: true,
        seoTitle: "Harbor Study Draft | Callum",
        seoDescription: "QA description.",
        streamUrl: "/media/demo/clips/amber-room.mp4",
        thumbnailUrl: "/media/demo/amber-room.svg",
        posterUrl: "/media/demo/amber-room.svg",
        rightsNotes: "CSV import rights still require review.",
        source: {
          isTrusted: true,
          isDemo: true,
          authStatus: "AUTHORIZED",
          requiresCommercialAuth: false,
        },
      },
      {
        sourceReviewed: true,
        licenseReviewed: true,
        consentReviewed: true,
        notes: "Would-be promotion attempt with demo media.",
      },
    );
    expect(blocked.ok).toBe(false);
    expect(blocked.reasons.some((r) => r.includes("Demo fixture media"))).toBe(true);
  });

  it("allows promotion only with non-demo media and full attestation", () => {
    const ok = evaluateDemoPromotion(
      {
        isDemo: true,
        title: "Licensed Harbor Study",
        moderationStatus: "APPROVED",
        rightsStatus: "LICENSED",
        ageVerifiedClaim: true,
        consentDocumented: true,
        seoTitle: "Licensed Harbor Study | Callum",
        seoDescription: "Licensed editorial sample.",
        streamUrl: "https://cdn.example.org/licensed/harbor.mp4",
        thumbnailUrl: "https://cdn.example.org/licensed/harbor.jpg",
        posterUrl: "https://cdn.example.org/licensed/harbor.jpg",
        rightsNotes: "License agreement on file for catalog use.",
        source: {
          isTrusted: true,
          isDemo: false,
          authStatus: "AUTHORIZED",
          requiresCommercialAuth: false,
        },
      },
      {
        sourceReviewed: true,
        licenseReviewed: true,
        consentReviewed: true,
        notes: "Reviewed source, license packet, and consent forms.",
      },
    );
    expect(ok.ok).toBe(true);

    const missingAttestation = evaluateDemoPromotion(
      {
        isDemo: true,
        title: "Licensed Harbor Study",
        moderationStatus: "APPROVED",
        rightsStatus: "LICENSED",
        ageVerifiedClaim: true,
        consentDocumented: true,
        seoTitle: "Licensed Harbor Study | Callum",
        seoDescription: "Licensed editorial sample.",
        streamUrl: "https://cdn.example.org/licensed/harbor.mp4",
        thumbnailUrl: "https://cdn.example.org/licensed/harbor.jpg",
        posterUrl: null,
        rightsNotes: "License agreement on file.",
        source: {
          isTrusted: true,
          isDemo: false,
          authStatus: "AUTHORIZED",
          requiresCommercialAuth: false,
        },
      },
      {
        sourceReviewed: false,
        licenseReviewed: true,
        consentReviewed: true,
        notes: "Incomplete attestation.",
      },
    );
    expect(missingAttestation.ok).toBe(false);
  });
});
