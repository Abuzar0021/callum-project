import { beforeEach, describe, expect, it, vi } from "vitest";

const readDb = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db", () => ({
  prisma: {
    video: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
    category: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
  },
  readDb,
  isDatabaseConfigured: () => true,
}));

import {
  getCategoryResult,
  getPublishedVideoResult,
  listPublishedVideosResult,
  relatedVideosResult,
} from "@/lib/videos";

describe("typed video/category result helpers", () => {
  beforeEach(() => {
    readDb.mockReset();
  });

  it("getPublishedVideoResult returns error status without collapsing to null", async () => {
    readDb.mockResolvedValue({ status: "error", message: "connection refused" });
    const result = await getPublishedVideoResult("amber-room-study");
    expect(result).toEqual({ status: "error", message: "connection refused" });
  });

  it("getPublishedVideoResult returns ok null for genuine missing", async () => {
    readDb.mockResolvedValue({ status: "ok", data: null });
    const result = await getPublishedVideoResult("does-not-exist");
    expect(result).toEqual({ status: "ok", data: null });
  });

  it("getCategoryResult returns unconfigured distinctly", async () => {
    readDb.mockResolvedValue({ status: "unconfigured" });
    await expect(getCategoryResult("editorial")).resolves.toEqual({
      status: "unconfigured",
    });
  });

  it("listPublishedVideosResult and relatedVideosResult preserve error", async () => {
    readDb.mockResolvedValue({ status: "error", message: "timeout" });
    await expect(
      listPublishedVideosResult({ categorySlug: "editorial" }),
    ).resolves.toEqual({ status: "error", message: "timeout" });
    await expect(relatedVideosResult("vid", ["cat"], 4)).resolves.toEqual({
      status: "error",
      message: "timeout",
    });
  });
});
