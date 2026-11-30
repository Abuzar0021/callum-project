import { describe, expect, it } from "vitest";
import { parseExternalSource } from "@/lib/embeds";

describe("parseExternalSource", () => {
  it("accepts library slugs", () => {
    expect(parseExternalSource("amber-room-study")).toEqual({
      kind: "library",
      videoSlug: "amber-room-study",
    });
  });

  it("parses youtube", () => {
    const r = parseExternalSource("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(r.kind).toBe("youtube");
    if (r.kind === "youtube") {
      expect(r.videoId).toBe("dQw4w9WgXcQ");
    }
  });

  it("rejects adult tube hosts honestly", () => {
    const r = parseExternalSource("https://www.pornhub.com/view_video.php?viewkey=abc");
    expect(r.kind).toBe("unsupported");
  });
});
