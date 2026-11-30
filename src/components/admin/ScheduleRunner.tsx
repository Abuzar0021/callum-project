"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function ScheduleRunner() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function run() {
    setBusy(true);
    setMessage("");
    const res = await fetch("/api/admin/schedule", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setMessage(data.error || "Scheduler failed");
      return;
    }
    setMessage(`Processed ${data.processed}, success ${data.success}`);
    router.refresh();
  }

  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 20 }}>
      <Button type="button" onClick={run} disabled={busy}>
        {busy ? "Running..." : "Run due publishes"}
      </Button>
      {message ? <span className="type-meta">{message}</span> : null}
    </div>
  );
}
