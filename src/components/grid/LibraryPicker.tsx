"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { parseExternalSource } from "@/lib/embeds";
import type { GridSlotSource } from "@/lib/grid-storage";
import { shouldUnoptimizeImage } from "@/lib/media";

export type LibraryVideo = {
  slug: string;
  title: string;
  thumbnailUrl?: string | null;
  posterUrl?: string | null;
  streamUrl?: string | null;
  isDemo?: boolean;
};

export function LibraryPicker({
  open,
  videos,
  onClose,
  onSelect,
}: {
  open: boolean;
  videos: LibraryVideo[];
  onClose: () => void;
  onSelect: (source: GridSlotSource) => void;
}) {
  const titleId = useId();
  const [external, setExternal] = useState("");
  const [error, setError] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      previouslyFocused.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  function applyExternal() {
    const parsed = parseExternalSource(external);
    if (parsed.kind === "unsupported") {
      setError(parsed.reason);
      return;
    }
    if (parsed.kind === "library") {
      const found = videos.find((v) => v.slug === parsed.videoSlug);
      if (!found) {
        setError("That library slug is not in the published catalog.");
        return;
      }
      onSelect({ type: "library", slug: found.slug });
      onClose();
      return;
    }
    if (parsed.kind === "youtube") {
      onSelect({
        type: "youtube",
        videoId: parsed.videoId,
        embedUrl: parsed.embedUrl,
      });
      onClose();
      return;
    }
    if (parsed.kind === "vimeo") {
      onSelect({
        type: "vimeo",
        videoId: parsed.videoId,
        embedUrl: parsed.embedUrl,
      });
      onClose();
    }
  }

  return (
    <div className="grid-picker-backdrop" role="presentation" onClick={onClose}>
      <div
        ref={dialogRef}
        className="grid-picker motion-fade-up"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid-picker-head">
          <h2 id={titleId} className="type-section" style={{ margin: 0 }}>
            Replace slot
          </h2>
          <Button ref={closeBtnRef} type="button" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
        <p className="type-body" style={{ margin: "0 0 16px" }}>
          Pick a Callum library title, or paste a supported external embed URL
          (YouTube or Vimeo only). Adult tube iframes are not supported.
        </p>

        <div className="grid-picker-list">
          {videos.map((video) => (
            <button
              key={video.slug}
              type="button"
              className="grid-picker-item pressable"
              onClick={() => {
                onSelect({ type: "library", slug: video.slug });
                onClose();
              }}
            >
              <span className="grid-picker-thumb">
                {video.thumbnailUrl ? (
                  <Image
                    src={video.thumbnailUrl}
                    alt={`${video.title} thumbnail`}
                    fill
                    sizes="96px"
                    unoptimized={shouldUnoptimizeImage(video.thumbnailUrl)}
                    style={{ objectFit: "cover" }}
                  />
                ) : null}
              </span>
              <span>
                <span className="grid-picker-title">{video.title}</span>
                <span className="type-meta" style={{ display: "block", marginTop: 4 }}>
                  {video.isDemo ? "Demo" : "Library"} · {video.slug}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="field" style={{ marginTop: 18 }}>
          <label htmlFor="external-embed">External embed URL</label>
          <input
            id="external-embed"
            className="input"
            value={external}
            onChange={(e) => {
              setExternal(e.target.value);
              setError("");
            }}
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </div>
        {error ? (
          <p className="type-body" style={{ color: "var(--danger)", margin: "8px 0 0" }} role="alert">
            {error}
          </p>
        ) : null}
        <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button type="button" onClick={applyExternal}>
            Use external
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              onSelect({ type: "empty" });
              onClose();
            }}
          >
            Clear slot
          </Button>
        </div>
      </div>
    </div>
  );
}
