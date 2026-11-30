"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function PublishActions({
  queueItemId,
  disabled,
}: {
  queueItemId: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function publish() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ queueItemId }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Publish failed");
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <Button type="button" onClick={publish} disabled={disabled || loading} variant="ghost">
        {loading ? "Publishing..." : "Publish"}
      </Button>
      {error ? (
        <div className="type-meta" style={{ color: "var(--danger)", marginTop: 4 }}>
          {error}
        </div>
      ) : null}
    </div>
  );
}
