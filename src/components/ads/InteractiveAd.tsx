"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { isSafeHttpUrl } from "@/lib/urls";

export type InteractiveAdData = {
  id: string;
  slug: string;
  name: string;
  partnerName?: string | null;
  headline?: string | null;
  body?: string | null;
  expandBody?: string | null;
  ctaLabel?: string | null;
  clickUrl?: string | null;
  trackingUrl?: string | null;
  isDemo?: boolean;
  clickCount?: number;
};

const DEMO_OPTIONS = [
  { id: "a", label: "Soft editorial" },
  { id: "b", label: "Studio polish" },
  { id: "c", label: "Quiet independent" },
];

export function InteractiveAd({
  ad,
  compact = false,
}: {
  ad: InteractiveAdData;
  compact?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [selection, setSelection] = useState(DEMO_OPTIONS[0].id);
  const [clicks, setClicks] = useState(ad.clickCount ?? 0);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");

  async function recordClick() {
    setPending(true);
    setStatus("");
    try {
      const res = await fetch("/api/ads/click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: ad.slug,
          selection,
          trackingUrl: ad.trackingUrl || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Click stub failed");
      setClicks(typeof data.clickCount === "number" ? data.clickCount : clicks + 1);
      setStatus("Click recorded (stub).");
      if (isSafeHttpUrl(ad.clickUrl)) {
        window.open(ad.clickUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Click stub failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <aside
      className={`interactive-ad ${compact ? "is-compact" : ""} motion-fade-up`}
      aria-label={ad.name}
    >
      <div className="interactive-ad-top">
        <span className="demo-badge">Sponsored</span>
        {ad.isDemo !== false ? (
          <span className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
            Demo placement — not a live partner buy
          </span>
        ) : (
          <span className="type-meta" style={{ textTransform: "none", letterSpacing: 0 }}>
            {ad.partnerName || "Partner"}
          </span>
        )}
      </div>

      <h3 className="interactive-ad-headline">{ad.headline || ad.name}</h3>
      {ad.body ? <p className="type-body interactive-ad-body">{ad.body}</p> : null}

      <div className="interactive-ad-options" role="radiogroup" aria-label="Demo selection">
        {DEMO_OPTIONS.map((opt) => (
          <label key={opt.id} className={`interactive-ad-option ${selection === opt.id ? "is-selected" : ""}`}>
            <input
              type="radio"
              name={`ad-select-${ad.slug}`}
              value={opt.id}
              checked={selection === opt.id}
              onChange={() => setSelection(opt.id)}
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>

      <div className="interactive-ad-actions">
        <Button type="button" variant="ghost" onClick={() => setExpanded((v) => !v)}>
          {expanded ? "Hide details" : "Expand info"}
        </Button>
        <Button type="button" onClick={recordClick} disabled={pending}>
          {pending ? "Recording..." : ad.ctaLabel || "Open CTA"}
        </Button>
      </div>

      {expanded ? (
        <div className="interactive-ad-expand motion-fade-up">
          <p className="type-body" style={{ margin: 0 }}>
            {ad.expandBody || "No expanded copy configured."}
          </p>
          <dl className="interactive-ad-meta">
            <div>
              <dt>Tracking</dt>
              <dd>{ad.trackingUrl || "Not set"}</dd>
            </div>
            <div>
              <dt>Destination</dt>
              <dd>{ad.clickUrl || "Not set"}</dd>
            </div>
            <div>
              <dt>Stub clicks</dt>
              <dd>{clicks}</dd>
            </div>
          </dl>
        </div>
      ) : null}

      {status ? (
        <p className="type-meta" style={{ marginTop: 12, textTransform: "none", letterSpacing: 0 }} role="status">
          {status}
        </p>
      ) : null}
    </aside>
  );
}
