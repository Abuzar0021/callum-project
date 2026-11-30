import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export type DbReadResult<T> =
  | { status: "ok"; data: T }
  | { status: "unconfigured" }
  | { status: "error"; message: string };

/** Distinguish missing config, query failure, and successful reads (including empty). */
export async function readDb<T>(fn: () => Promise<T>): Promise<DbReadResult<T>> {
  if (!isDatabaseConfigured()) return { status: "unconfigured" };
  try {
    return { status: "ok", data: await fn() };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database query failed";
    console.error("[db]", message);
    return { status: "error", message };
  }
}

/** Convenience for callers that only need a fallback value. Prefer `readDb` when UX must differ. */
export async function withDb<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  const result = await readDb(fn);
  return result.status === "ok" ? result.data : fallback;
}
