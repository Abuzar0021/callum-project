import type { DbReadResult } from "@/lib/db";

/** UI/page state for a single entity loaded via `readDb` (null = missing when ok). */
export type EntityPageState<T> =
  | { kind: "ready"; data: T }
  | { kind: "missing" }
  | { kind: "unconfigured" }
  | { kind: "error" };

/** UI/page state for a list loaded via `readDb` (empty array is success). */
export type ListPageState<T> =
  | { kind: "ready"; data: T[] }
  | { kind: "empty" }
  | { kind: "unconfigured" }
  | { kind: "error" };

export function resolveEntityResult<T>(
  result: DbReadResult<T | null>,
): EntityPageState<T> {
  if (result.status === "unconfigured") return { kind: "unconfigured" };
  if (result.status === "error") return { kind: "error" };
  if (result.data == null) return { kind: "missing" };
  return { kind: "ready", data: result.data };
}

export function resolveListResult<T>(result: DbReadResult<T[]>): ListPageState<T> {
  if (result.status === "unconfigured") return { kind: "unconfigured" };
  if (result.status === "error") return { kind: "error" };
  if (result.data.length === 0) return { kind: "empty" };
  return { kind: "ready", data: result.data };
}
