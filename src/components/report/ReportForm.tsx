"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";

const REASONS = [
  "Rights dispute / copyright",
  "Non-consent concern",
  "CSAM or minor involvement concern",
  "Mislabeled or misleading metadata",
  "Spam or scam",
  "Other",
] as const;

export function ReportForm({ defaultVideoSlug }: { defaultVideoSlug?: string }) {
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [reportId, setReportId] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    setMessage("");
    setReportId("");
    const form = new FormData(e.currentTarget);
    const payload = {
      videoSlug: String(form.get("videoSlug") || ""),
      reason: String(form.get("reason") || ""),
      details: String(form.get("details") || ""),
      reporterEmail: String(form.get("reporterEmail") || ""),
    };
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not submit report");
      }
      setStatus("done");
      setReportId(typeof data.id === "string" ? data.id : "");
      setMessage("Report received. Thank you.");
      e.currentTarget.reset();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Could not submit report");
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 14 }}>
      <p className="type-meta" style={{ margin: 0 }}>
        Read the{" "}
        <Link href="/content-policy" className="nav-link">
          content policy
        </Link>{" "}
        before submitting. This form is a staff review queue, not emergency services.
      </p>
      <div className="field">
        <label htmlFor="videoSlug">Video slug (optional)</label>
        <input
          id="videoSlug"
          name="videoSlug"
          className="input"
          defaultValue={defaultVideoSlug ?? ""}
          placeholder="amber-room-study"
        />
      </div>
      <div className="field">
        <label htmlFor="reason">Reason</label>
        <select id="reason" name="reason" className="select" required defaultValue="">
          <option value="" disabled>
            Select a reason
          </option>
          {REASONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="details">Details</label>
        <textarea id="details" name="details" className="textarea" />
      </div>
      <div className="field">
        <label htmlFor="reporterEmail">Email (optional)</label>
        <input
          id="reporterEmail"
          name="reporterEmail"
          type="email"
          className="input"
          autoComplete="email"
        />
      </div>
      <div>
        <Button type="submit" disabled={status === "saving"}>
          {status === "saving" ? "Sending..." : "Submit report"}
        </Button>
      </div>
      {message ? (
        <p
          className="type-body"
          role="status"
          style={{ color: status === "error" ? "var(--danger)" : "var(--text)" }}
        >
          {message}
          {reportId ? ` Reference: ${reportId}` : ""}
        </p>
      ) : null}
    </form>
  );
}
