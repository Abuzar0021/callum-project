"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";

export type EditableAd = {
  id: string;
  slug: string;
  name: string;
  placement: string;
  isActive: boolean;
  partnerName: string | null;
  headline: string | null;
  body: string | null;
  expandBody: string | null;
  ctaLabel: string | null;
  clickUrl: string | null;
  trackingUrl: string | null;
  isDemo: boolean;
  clickCount: number;
  notes: string | null;
};

export function AdEditor({ ad }: { ad: EditableAd }) {
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const form = new FormData(e.currentTarget);
    const payload = {
      id: ad.id,
      name: String(form.get("name") || ""),
      partnerName: String(form.get("partnerName") || ""),
      headline: String(form.get("headline") || ""),
      body: String(form.get("body") || ""),
      expandBody: String(form.get("expandBody") || ""),
      ctaLabel: String(form.get("ctaLabel") || ""),
      clickUrl: String(form.get("clickUrl") || ""),
      trackingUrl: String(form.get("trackingUrl") || ""),
      notes: String(form.get("notes") || ""),
      isActive: form.get("isActive") === "on",
      isDemo: form.get("isDemo") === "on",
    };
    try {
      const res = await fetch("/api/admin/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Save failed");
      setMessage("Saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      style={{
        border: "1px solid var(--border)",
        background: "var(--surface)",
        padding: 16,
        display: "grid",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontWeight: 560 }}>{ad.slug}</div>
          <div className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
            {ad.placement} · stub clicks {ad.clickCount}
          </div>
        </div>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input type="checkbox" name="isActive" defaultChecked={ad.isActive} />
          Active
        </label>
      </div>

      <div className="field">
        <label htmlFor={`name-${ad.id}`}>Name</label>
        <input id={`name-${ad.id}`} name="name" className="input" defaultValue={ad.name} required />
      </div>
      <div className="field">
        <label htmlFor={`partner-${ad.id}`}>Partner</label>
        <input
          id={`partner-${ad.id}`}
          name="partnerName"
          className="input"
          defaultValue={ad.partnerName ?? ""}
        />
      </div>
      <div className="field">
        <label htmlFor={`headline-${ad.id}`}>Headline</label>
        <input
          id={`headline-${ad.id}`}
          name="headline"
          className="input"
          defaultValue={ad.headline ?? ""}
        />
      </div>
      <div className="field">
        <label htmlFor={`body-${ad.id}`}>Body</label>
        <textarea id={`body-${ad.id}`} name="body" className="textarea" defaultValue={ad.body ?? ""} />
      </div>
      <div className="field">
        <label htmlFor={`expand-${ad.id}`}>Expand body</label>
        <textarea
          id={`expand-${ad.id}`}
          name="expandBody"
          className="textarea"
          defaultValue={ad.expandBody ?? ""}
        />
      </div>
      <div className="field">
        <label htmlFor={`cta-${ad.id}`}>CTA label</label>
        <input id={`cta-${ad.id}`} name="ctaLabel" className="input" defaultValue={ad.ctaLabel ?? ""} />
      </div>
      <div className="field">
        <label htmlFor={`click-${ad.id}`}>Click URL</label>
        <input id={`click-${ad.id}`} name="clickUrl" className="input" defaultValue={ad.clickUrl ?? ""} />
      </div>
      <div className="field">
        <label htmlFor={`track-${ad.id}`}>Tracking URL</label>
        <input
          id={`track-${ad.id}`}
          name="trackingUrl"
          className="input"
          defaultValue={ad.trackingUrl ?? ""}
        />
      </div>
      <div className="field">
        <label htmlFor={`notes-${ad.id}`}>Notes</label>
        <input id={`notes-${ad.id}`} name="notes" className="input" defaultValue={ad.notes ?? ""} />
      </div>
      <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input type="checkbox" name="isDemo" defaultChecked={ad.isDemo} />
        Label as demo
      </label>
      <div>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save ad"}
        </Button>
      </div>
      {message ? (
        <p className="type-body" style={{ margin: 0 }} role="status">
          {message}
        </p>
      ) : null}
    </form>
  );
}
