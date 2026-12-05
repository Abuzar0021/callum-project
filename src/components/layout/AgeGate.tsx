"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";

const KEY = "callum_age_ack_v1";

/**
 * Soft 18+ acknowledgment for UX only. Not legal age verification.
 */
export function AgeGate() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const acceptRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY) !== "1") setOpen(true);
    } catch {
      setOpen(true);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    acceptRef.current?.focus();
    const previouslyFocused = document.activeElement as HTMLElement | null;

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previouslyFocused?.focus?.();
    };
  }, [open]);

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
        ref={dialogRef}
        className="age-gate motion-fade-up"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <p className="type-meta" style={{ marginBottom: 8 }}>
          Adults only
        </p>
        <h2 id={titleId} className="type-section" style={{ margin: "0 0 10px" }}>
          Are you 18 or older?
        </h2>
        <p id={descId} className="type-body" style={{ margin: "0 0 16px" }}>
          This preview is for adults. This soft acknowledgment is UX only — not legal age
          verification, ID checks, or jurisdiction-grade AV. Where the law requires stronger
          controls, those rules still apply.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Button ref={acceptRef} type="button" onClick={accept}>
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
