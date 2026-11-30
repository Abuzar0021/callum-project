"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

const SAMPLE = `title,description,external_id,category,keywords,duration_seconds,thumbnail_url,stream_url,rights_status,age_verified,consent_documented
Harbor Study Draft,Demo import row for publishing automation.,csv-harbor-1,editorial,"slow burn;natural light",520,/media/demo/amber-room.svg,/media/demo/clips/amber-room.mp4,CLEARED,true,true
Harbor Study Draft,Duplicate title should be detected.,csv-harbor-dupe,editorial,dialogue,400,,,UNKNOWN,false,false
underage example,Should be rejected by prohibited screening.,csv-bad-1,archive,short form,100,,,UNKNOWN,false,false
`;

export function ImportPanel({
  sources,
}: {
  sources: { id: string; name: string; slug: string; connectorType: string; authStatus: string }[];
}) {
  const router = useRouter();
  const [csv, setCsv] = useState(SAMPLE);
  const [sourceId, setSourceId] = useState(
    sources.find((s) => s.connectorType === "CSV")?.id || sources[0]?.id || "",
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function runImport() {
    setBusy(true);
    setMessage("");
    const res = await fetch("/api/admin/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv, sourceId: sourceId || undefined }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setMessage(data.error || "Import failed");
      return;
    }
    setMessage(
      `Job ${data.job.id}: imported ${data.job.importedCount}, duplicates ${data.job.duplicateCount}, rejected ${data.job.rejectedCount}`,
    );
    router.refresh();
  }

  return (
    <div style={{ display: "grid", gap: 12, marginBottom: 28 }}>
      <label className="type-meta" style={{ display: "grid", gap: 6 }}>
        Source connector
        <select
          value={sourceId}
          onChange={(e) => setSourceId(e.target.value)}
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            color: "var(--ink)",
            padding: "10px 12px",
          }}
        >
          {sources.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.connectorType} / {s.authStatus})
            </option>
          ))}
        </select>
      </label>
      <label className="type-meta" style={{ display: "grid", gap: 6 }}>
        CSV paste
        <textarea
          value={csv}
          onChange={(e) => setCsv(e.target.value)}
          rows={10}
          style={{
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 12,
            background: "var(--surface)",
            border: "1px solid var(--border)",
            color: "var(--ink)",
            padding: 12,
            resize: "vertical",
          }}
        />
      </label>
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <Button type="button" onClick={runImport} disabled={busy || !csv.trim()}>
          {busy ? "Importing..." : "Run CSV import"}
        </Button>
        {message ? <span className="type-meta">{message}</span> : null}
      </div>
    </div>
  );
}
