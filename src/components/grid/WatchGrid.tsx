"use client";

import { useEffect, useMemo, useState } from "react";
import { GridPlayerSlot } from "@/components/grid/GridPlayerSlot";
import { LibraryPicker, type LibraryVideo } from "@/components/grid/LibraryPicker";
import {
  defaultGridState,
  loadGridState,
  saveGridState,
  type GridPersistedState,
  type GridSlotState,
} from "@/lib/grid-storage";
import { EMBED_POLICY_SUMMARY } from "@/lib/embeds";
import { Button } from "@/components/ui/Button";

export function WatchGrid({ library }: { library: LibraryVideo[] }) {
  const defaultSlugs = library
    .slice(0, 4)
    .map((v) => v.slug)
    .join("|");
  const defaults = useMemo(
    () => defaultGridState(defaultSlugs ? defaultSlugs.split("|") : []),
    [defaultSlugs],
  );
  const [state, setState] = useState<GridPersistedState>(defaults);
  const [readyToPersist, setReadyToPersist] = useState(false);
  const [pickerSlotId, setPickerSlotId] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadGridState();
    if (saved) setState(saved);
    else setState(defaults);
    setReadyToPersist(true);
  }, [defaults]);

  useEffect(() => {
    if (!readyToPersist) return;
    saveGridState(state);
  }, [state, readyToPersist]);

  function updateSlot(id: string, next: GridSlotState) {
    setState((prev) => ({
      ...prev,
      slots: prev.slots.map((s) => (s.id === id ? next : s)),
    }));
  }

  function setMode(mode: "grid" | "single") {
    setState((prev) => ({
      ...prev,
      mode,
      focusedSlotId:
        mode === "single"
          ? prev.focusedSlotId ?? prev.slots[0]?.id ?? null
          : null,
    }));
  }

  const visibleSlots =
    state.mode === "single" && state.focusedSlotId
      ? state.slots.filter((s) => s.id === state.focusedSlotId)
      : state.slots;

  const pickerOpen = Boolean(pickerSlotId);

  return (
    <div className="watch-grid-shell">
      <div className="watch-grid-toolbar">
        <div className="watch-grid-modes" role="group" aria-label="View mode">
          <button
            type="button"
            className={`grid-ctrl pressable ${state.mode === "grid" ? "is-active" : ""}`}
            aria-pressed={state.mode === "grid"}
            onClick={() => setMode("grid")}
          >
            Grid
          </button>
          <button
            type="button"
            className={`grid-ctrl pressable ${state.mode === "single" ? "is-active" : ""}`}
            aria-pressed={state.mode === "single"}
            onClick={() => setMode("single")}
          >
            Single
          </button>
        </div>
        <p className="type-meta" style={{ margin: 0, textTransform: "none", letterSpacing: 0 }}>
          Choices persist in localStorage. Autoplay starts muted when the browser requires it.
        </p>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setState(defaults);
            saveGridState(defaults);
          }}
        >
          Reset grid
        </Button>
      </div>

      <div className={`watch-grid ${state.mode === "single" ? "is-single" : ""}`}>
        {visibleSlots.map((slot) => (
          <GridPlayerSlot
            key={slot.id}
            slot={slot}
            library={library}
            expanded={state.mode === "single" || state.focusedSlotId === slot.id}
            onChange={(next) => updateSlot(slot.id, next)}
            onReplace={() => setPickerSlotId(slot.id)}
            onExpand={() => {
              if (state.mode === "single" && state.focusedSlotId === slot.id) {
                setMode("grid");
                return;
              }
              setState((prev) => ({
                ...prev,
                mode: "single",
                focusedSlotId: slot.id,
              }));
            }}
          />
        ))}
      </div>

      <p className="type-body" style={{ marginTop: 16, fontSize: "0.875rem" }}>
        {EMBED_POLICY_SUMMARY}
      </p>

      <LibraryPicker
        open={pickerOpen}
        videos={library}
        onClose={() => setPickerSlotId(null)}
        onSelect={(source) => {
          if (!pickerSlotId) return;
          const current = state.slots.find((s) => s.id === pickerSlotId);
          if (!current) return;
          updateSlot(pickerSlotId, { ...current, source });
          setPickerSlotId(null);
        }}
      />
    </div>
  );
}
