"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function ModerationActions({
  videoId,
  seoTitle,
  seoDescription,
}: {
  videoId: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function apply(moderationStatus: "APPROVED" | "FLAGGED" | "REMOVED" | "PENDING") {
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/moderate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        videoId,
        moderationStatus,
        rightsStatus: moderationStatus === "APPROVED" ? "CLEARED" : undefined,
        ageVerifiedClaim: moderationStatus === "APPROVED" ? true : undefined,
        consentDocumented: moderationStatus === "APPROVED" ? true : undefined,
        seoTitle: seoTitle || undefined,
        seoDescription: seoDescription || undefined,
        rightsNotes:
          moderationStatus === "APPROVED"
            ? "Demo clearance set during moderation review."
            : undefined,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Update failed");
      return;
    }
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: 6 }}>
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
      </div>
      {error ? (
        <div className="type-meta" style={{ color: "var(--danger)" }}>
          {error}
        </div>
      ) : null}
    </div>
  );
}
