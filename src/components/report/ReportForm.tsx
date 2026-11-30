"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";

export function ReportForm({ defaultVideoSlug }: { defaultVideoSlug?: string }) {
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    setMessage("");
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
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not submit report");
      }
      setStatus("done");
      setMessage("Report received. Thank you.");
      e.currentTarget.reset();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Could not submit report");
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 14 }}>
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
        <input
          id="reason"
          name="reason"
          className="input"
          required
          minLength={3}
          placeholder="Rights dispute, non-consent concern, mislabeled, other"
        />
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
        </p>
      ) : null}
    </form>
  );
}
