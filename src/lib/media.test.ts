import { describe, expect, it } from "vitest";
import { shouldUnoptimizeImage } from "@/lib/media";

describe("shouldUnoptimizeImage", () => {
  it("unoptimizes svg, data, and remote http(s) urls", () => {
    expect(shouldUnoptimizeImage("/media/demo/x.svg")).toBe(true);
    expect(shouldUnoptimizeImage("https://cdn.example/poster.jpg")).toBe(true);
    expect(shouldUnoptimizeImage("http://cdn.example/poster.jpg")).toBe(true);
    expect(shouldUnoptimizeImage("/media/demo/x.jpg")).toBe(false);
  });
});
