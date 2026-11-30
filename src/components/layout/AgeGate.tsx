"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

const KEY = "callum_age_ack_v1";

/**
 * Soft 18+ acknowledgment for UX only. Not legal age verification.
 */
export function AgeGate() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY) !== "1") setOpen(true);
    } catch {
      setOpen(true);
    }
  }, []);

  if (!open) return null;

  function accept() {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      // Storage may be blocked; still dismiss for this view.
    }
    setOpen(false);
  }

  return (
    <div className="age-gate-backdrop" role="presentation">
      <div
        className="age-gate motion-fade-up"
        role="dialog"
        aria-modal="true"
        aria-labelledby="age-gate-title"
        aria-describedby="age-gate-desc"
      >
        <p className="type-meta" style={{ marginBottom: 8 }}>
          Adults only
        </p>
        <h2 id="age-gate-title" className="type-section" style={{ margin: "0 0 10px" }}>
          Are you 18 or older?
        </h2>
        <p id="age-gate-desc" className="type-body" style={{ margin: "0 0 16px" }}>
          This preview is for adults. Continuing confirms you meet the age requirement
          where you are. Where the law requires stronger checks, those rules still apply.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Button type="button" onClick={accept}>
            Enter
          </Button>
          <a className="btn btn-ghost" href="https://www.google.com">
            Leave
          </a>
        </div>
      </div>
    </div>
  );
}
