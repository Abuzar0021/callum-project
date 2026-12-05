"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

type RightsStatus = "UNKNOWN" | "CLEARED" | "LICENSED" | "DISPUTED" | "TAKEDOWN";

export function ModerationActions({
  videoId,
  seoTitle,
  seoDescription,
  initialRightsStatus,
  initialAgeVerifiedClaim,
  initialConsentDocumented,
}: {
  videoId: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  initialRightsStatus: RightsStatus;
  initialAgeVerifiedClaim: boolean;
  initialConsentDocumented: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [rightsStatus, setRightsStatus] = useState<RightsStatus>(initialRightsStatus);
  const [ageVerifiedClaim, setAgeVerifiedClaim] = useState(initialAgeVerifiedClaim);
  const [consentDocumented, setConsentDocumented] = useState(initialConsentDocumented);

  async function post(body: Record<string, unknown>) {
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/moderate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Update failed");
      return false;
    }
    router.refresh();
    return true;
  }

  async function saveRightsClaims() {
    await post({
      videoId,
      rightsStatus,
      ageVerifiedClaim,
      consentDocumented,
      seoTitle: seoTitle || undefined,
      seoDescription: seoDescription || undefined,
      rightsNotes: "Rights and consent claims set explicitly during review.",
    });
  }

  async function apply(moderationStatus: "APPROVED" | "FLAGGED" | "REMOVED" | "PENDING") {
    // Moderation is independent of rights and consent. Never derive those gates here.
    await post({
      videoId,
      moderationStatus,
      seoTitle: seoTitle || undefined,
      seoDescription: seoDescription || undefined,
    });
  }

  async function promoteFromDemo() {
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/promote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        videoId,
        sourceReviewed: true,
        licenseReviewed: true,
        consentReviewed: true,
        notes:
          "Admin-attested source, license, and consent review before clearing demo flag. Demo fixture media remains blocked server-side.",
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(
        Array.isArray(data.reasons)
          ? data.reasons[0]
          : data.error || "Promotion blocked",
      );
      return;
    }
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <label className="type-meta" style={{ display: "grid", gap: 4 }}>
        Rights
        <select
          value={rightsStatus}
          onChange={(e) => setRightsStatus(e.target.value as RightsStatus)}
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            color: "var(--ink)",
            padding: "6px 8px",
          }}
        >
          {(["UNKNOWN", "CLEARED", "LICENSED", "DISPUTED", "TAKEDOWN"] as const).map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </label>
      <label className="type-meta" style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input
          type="checkbox"
          checked={ageVerifiedClaim}
          onChange={(e) => setAgeVerifiedClaim(e.target.checked)}
        />
        Age verified claim
      </label>
      <label className="type-meta" style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input
          type="checkbox"
          checked={consentDocumented}
          onChange={(e) => setConsentDocumented(e.target.checked)}
        />
        Consent documented
      </label>
      <Button type="button" variant="ghost" disabled={busy} onClick={saveRightsClaims}>
        Save rights / claims
      </Button>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        <Button type="button" variant="ghost" disabled={busy} onClick={() => apply("APPROVED")}>
          Approve
        </Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={() => apply("FLAGGED")}>
          Flag
        </Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={() => apply("REMOVED")}>
          Remove
        </Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={promoteFromDemo}>
          Promote (clear demo)
        </Button>
      </div>
      {error ? (
        <div className="type-meta" style={{ color: "var(--danger)" }}>
          {error}
        </div>
      ) : null}
    </div>
  );
}
