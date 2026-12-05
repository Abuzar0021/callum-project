"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function PublishActions({
  queueItemId,
  videoId,
  canPublish,
  canUnpublish,
}: {
  queueItemId: string;
  videoId: string;
  canPublish?: boolean;
  canUnpublish?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<"publish" | "unpublish" | null>(null);
  const [error, setError] = useState("");

  async function publish() {
    setLoading("publish");
    setError("");
    const res = await fetch("/api/admin/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ queueItemId }),
    });
    setLoading(null);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Publish failed");
      return;
    }
    router.refresh();
  }

  async function unpublish() {
    setLoading("unpublish");
    setError("");
    const res = await fetch("/api/admin/unpublish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoId }),
    });
    setLoading(null);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Unpublish failed");
      return;
    }
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: 6 }}>
      {canPublish ? (
        <Button type="button" onClick={publish} disabled={loading !== null} variant="ghost">
          {loading === "publish" ? "Publishing..." : "Publish"}
        </Button>
      ) : null}
      {canUnpublish ? (
        <Button type="button" onClick={unpublish} disabled={loading !== null} variant="ghost">
          {loading === "unpublish" ? "Unpublishing..." : "Unpublish"}
        </Button>
      ) : null}
      {!canPublish && !canUnpublish ? (
        <span className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
          No action
        </span>
      ) : null}
      {error ? (
        <div className="type-meta" style={{ color: "var(--danger)", marginTop: 4 }}>
          {error}
        </div>
      ) : null}
    </div>
  );
}
