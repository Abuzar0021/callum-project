"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

const KEY = "callum_age_ack_v1";

/**
 * Soft 18+ acknowledgment only. Not jurisdiction-grade age verification.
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
      // sessionStorage may be blocked; still dismiss for this view.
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
      >
        <p className="type-meta" style={{ marginBottom: 8 }}>
          Adults only
        </p>
        <h2 id="age-gate-title" className="type-section" style={{ margin: "0 0 10px" }}>
          Confirm you are 18 or older
        </h2>
        <p className="type-body" style={{ margin: "0 0 16px" }}>
          Callum is an adult discovery product. This acknowledgment is a soft UX gate
          stored in sessionStorage. It is not jurisdiction-grade age verification and
          does not replace legal AV requirements where they apply.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Button type="button" onClick={accept}>
            I am 18 or older
          </Button>
          <a className="btn btn-ghost" href="https://www.google.com">
            Exit
          </a>
        </div>
      </div>
    </div>
  );
}
