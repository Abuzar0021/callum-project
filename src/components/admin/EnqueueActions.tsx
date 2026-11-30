"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function EnqueueActions({ videoId }: { videoId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");

  async function enqueue() {
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/enqueue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        videoId,
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
        notes: "Queued from moderation review.",
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error || "Enqueue failed");
      return;
    }
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: 6 }}>
      <input
        type="datetime-local"
        value={scheduledAt}
        onChange={(e) => setScheduledAt(e.target.value)}
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          color: "var(--ink)",
          padding: "8px 10px",
        }}
      />
      <Button type="button" variant="ghost" disabled={busy} onClick={enqueue}>
        {busy ? "Queuing..." : "Add to queue"}
      </Button>
      {error ? (
        <div className="type-meta" style={{ color: "var(--danger)" }}>
          {error}
        </div>
      ) : null}
    </div>
  );
}
