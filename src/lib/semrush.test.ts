import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { getSemrushMode, lookupKeywordMetrics } from "@/lib/semrush";

describe("semrush adapter", () => {
  const prev = process.env.SEMRUSH_API_KEY;

  afterEach(() => {
    if (prev === undefined) delete process.env.SEMRUSH_API_KEY;
    else process.env.SEMRUSH_API_KEY = prev;
  });

  beforeEach(() => {
    delete process.env.SEMRUSH_API_KEY;
  });

  it("reports demo mode without a key", () => {
    expect(getSemrushMode()).toBe("demo");
  });

  it("returns labeled demo metrics when key missing", async () => {
    const result = await lookupKeywordMetrics(["editorial adult video"], "us");
    expect(result.mode).toBe("demo");
    expect(result.metrics[0]?.provider).toBe("callum-demo");
    expect(result.metrics[0]?.mode).toBe("demo");
    expect(result.message.toLowerCase()).toContain("demo mode");
  });

  it("does not invent live success without a key", async () => {
    const result = await lookupKeywordMetrics(["anything"], "us");
    expect(result.mode).not.toBe("live");
    expect(result.metrics.every((m) => m.provider === "callum-demo")).toBe(true);
  });
});
