export type GridSlotSource =
  | { type: "library"; slug: string }
  | { type: "youtube"; videoId: string; embedUrl: string }
  | { type: "vimeo"; videoId: string; embedUrl: string }
  | { type: "empty" };

export type GridSlotState = {
  id: string;
  source: GridSlotSource;
  muted: boolean;
  loop: boolean;
};

export type GridPersistedState = {
  version: 1;
  mode: "grid" | "single";
  focusedSlotId: string | null;
  slots: GridSlotState[];
};

export const GRID_STORAGE_KEY = "callum.watch.grid.v1";

export function defaultGridState(slugs: string[]): GridPersistedState {
  const picked = [...slugs, "", "", "", ""].slice(0, 4);
  const slots: GridSlotState[] = picked.map((slug, i) => ({
    id: `slot-${i + 1}`,
    source: slug ? { type: "library", slug } : { type: "empty" },
    muted: true,
    loop: true,
  }));
  return {
    version: 1,
    mode: "grid",
    focusedSlotId: null,
    slots,
  };
}

export function loadGridState(): GridPersistedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(GRID_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GridPersistedState;
    if (parsed?.version !== 1 || !Array.isArray(parsed.slots)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveGridState(state: GridPersistedState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(GRID_STORAGE_KEY, JSON.stringify(state));
}
