import { describe, expect, it } from "vitest";
import { screenKeywordPhrase } from "@/lib/prohibited-terms";

describe("screenKeywordPhrase", () => {
  it("blocks minor-related phrases", () => {
    const hit = screenKeywordPhrase("underage casting");
    expect(hit.hit).toBe(true);
    expect(hit.severity).toBe("block");
  });

  it("allows ordinary adult catalog phrases", () => {
    const hit = screenKeywordPhrase("editorial adult video");
    expect(hit.hit).toBe(false);
  });
});
