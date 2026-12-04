"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { GridSlotState } from "@/lib/grid-storage";
import type { LibraryVideo } from "@/components/grid/LibraryPicker";
import { Skeleton } from "@/components/ui/Skeleton";
import { shouldUnoptimizeImage } from "@/lib/media";

export function GridPlayerSlot({
  slot,
  library,
  expanded,
  onChange,
  onReplace,
  onExpand,
}: {
  slot: GridSlotState;
  library: LibraryVideo[];
  expanded: boolean;
  onChange: (next: GridSlotState) => void;
  onReplace: () => void;
  onExpand: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  const source = slot.source;
  const libraryVideo =
    source.type === "library"
      ? library.find((v) => v.slug === source.slug)
      : null;

  useEffect(() => {
    setPlaying(false);
    setReady(false);
  }, [slot.source]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = slot.muted;
    el.loop = slot.loop;
    // Cached media may have already fired canplay before React attached handlers.
    if (el.readyState >= 2) setReady(true);
  }, [slot.muted, slot.loop, slot.source]);

  async function togglePlay() {
    const el = videoRef.current;
    if (!el) return;
    try {
      if (el.paused) {
        // Autoplay policy: start muted if browser blocks unmuted play.
        if (!slot.muted) {
          try {
            await el.play();
          } catch {
            el.muted = true;
            onChange({ ...slot, muted: true });
            await el.play();
          }
        } else {
          await el.play();
        }
        setReady(true);
        setPlaying(true);
      } else {
        el.pause();
        setPlaying(false);
      }
    } catch {
      setPlaying(false);
    }
  }

  const isEmbed = source.type === "youtube" || source.type === "vimeo";
  const isEmpty = source.type === "empty";
  const title =
    libraryVideo?.title ||
    (slot.source.type === "youtube"
      ? `YouTube ${slot.source.videoId}`
      : slot.source.type === "vimeo"
        ? `Vimeo ${slot.source.videoId}`
        : "Empty slot");

  return (
    <article className={`grid-slot ${expanded ? "is-expanded" : ""}`}>
      <div className="grid-slot-media">
        {!ready && !isEmpty && !isEmbed ? <Skeleton variant="media" className="grid-slot-skel" /> : null}

        {isEmpty ? (
          <div className="grid-slot-empty">
            <p className="type-body" style={{ margin: 0, color: "var(--text)" }}>
              Empty slot
            </p>
            <button type="button" className="btn btn-ghost pressable" onClick={onReplace}>
              Add from library
            </button>
          </div>
        ) : null}

        {slot.source.type === "library" && libraryVideo?.streamUrl ? (
          <>
            {!ready && (libraryVideo.posterUrl || libraryVideo.thumbnailUrl) ? (
              <Image
                src={libraryVideo.posterUrl || libraryVideo.thumbnailUrl || ""}
                alt={`${libraryVideo.title} poster`}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                unoptimized={shouldUnoptimizeImage(
                  libraryVideo.posterUrl || libraryVideo.thumbnailUrl,
                )}
                style={{ objectFit: "cover" }}
                className="grid-slot-poster"
              />
            ) : null}
            <video
              key={libraryVideo.streamUrl}
              ref={videoRef}
              className="grid-slot-video"
              playsInline
              preload="metadata"
              src={libraryVideo.streamUrl}
              poster={libraryVideo.posterUrl || libraryVideo.thumbnailUrl || undefined}
              muted={slot.muted}
              loop={slot.loop}
              onLoadedMetadata={() => setReady(true)}
              onLoadedData={() => setReady(true)}
              onCanPlay={() => setReady(true)}
              onPlay={() => {
                setReady(true);
                setPlaying(true);
              }}
              onPause={() => setPlaying(false)}
              onClick={togglePlay}
            />
          </>
        ) : null}

        {slot.source.type === "library" && libraryVideo && !libraryVideo.streamUrl ? (
          <div className="grid-slot-empty">
            {libraryVideo.thumbnailUrl ? (
              <Image
                src={libraryVideo.thumbnailUrl}
                alt={`${libraryVideo.title} thumbnail`}
                fill
                sizes="400px"
                unoptimized={shouldUnoptimizeImage(libraryVideo.thumbnailUrl)}
                style={{ objectFit: "cover" }}
              />
            ) : null}
            <div className="grid-slot-empty-overlay">
              <p className="type-body" style={{ margin: 0 }}>
                No stream URL for this demo title.
              </p>
            </div>
          </div>
        ) : null}

        {isEmbed && (source.type === "youtube" || source.type === "vimeo") ? (
          <iframe
            className="grid-slot-embed"
            src={source.embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            onLoad={() => setReady(true)}
          />
        ) : null}
      </div>

      <div className="grid-slot-bar">
        <div className="grid-slot-copy">
          <h3 className="grid-slot-title">{title}</h3>
          {libraryVideo?.isDemo || slot.source.type !== "library" ? (
            <span className="demo-badge">
              {slot.source.type === "library" ? "Demo" : "External · provider audio"}
            </span>
          ) : null}
        </div>
        <div className="grid-slot-controls">
          {!isEmbed && !isEmpty ? (
            <>
              <button type="button" className="grid-ctrl pressable" onClick={togglePlay} aria-pressed={playing}>
                {playing ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                className="grid-ctrl pressable"
                onClick={() => onChange({ ...slot, muted: !slot.muted })}
                aria-pressed={!slot.muted}
                aria-label={slot.muted ? "Unmute audio" : "Mute audio"}
              >
                {slot.muted ? "Muted" : "Sound on"}
              </button>
              <button
                type="button"
                className="grid-ctrl pressable"
                onClick={() => onChange({ ...slot, loop: !slot.loop })}
                aria-pressed={slot.loop}
              >
                {slot.loop ? "Loop on" : "Loop off"}
              </button>
            </>
          ) : null}
          <button type="button" className="grid-ctrl pressable" onClick={onExpand}>
            {expanded ? "Shrink" : "Expand"}
          </button>
          <button type="button" className="grid-ctrl pressable" onClick={onReplace}>
            Replace
          </button>
        </div>
      </div>
    </article>
  );
}
