import { describe, expect, it } from "vitest";
import { isAllowedMediaReference, videoContentEditSchema } from "@/lib/admin-video-edit";

describe("safe content editing", () => {
  it("allows approved local paths and HTTPS addresses", () => {
    expect(isAllowedMediaReference("/media/demo/clips/amber-room.mp4")).toBe(true);
    expect(isAllowedMediaReference("https://cdn.example.org/video.mp4")).toBe(true);
    expect(isAllowedMediaReference("")).toBe(true);
  });
  it("rejects script URLs, traversal, private hosts and embedded credentials", () => {
    const blocked = [
      "javascript:alert(1)", "//evil.example/a.jpg", "http://example.org/a.mp4",
      "/media/../../private", "https://user:pass@media.example/a.mp4",
      "https://127.0.0.1/a.mp4", "https://192.168.1.1/a.mp4",
      "https://localhost/a.mp4",
    ];
    for (const value of blocked) expect(isAllowedMediaReference(value)).toBe(false);
  });
  it("rejects unsafe media and overlong descriptions", () => {
    const base = {
      title: "Editorial example", description: "Original notes",
      seoTitle: "Editorial example", seoDescription: "Short description",
      thumbnailUrl: "", posterUrl: "", streamUrl: "/media/demo/clips/amber-room.mp4",
      categoryId: "",
    };
    expect(videoContentEditSchema.safeParse(base).success).toBe(true);
    expect(videoContentEditSchema.safeParse({ ...base, streamUrl: "javascript:bad" }).success).toBe(false);
    expect(videoContentEditSchema.safeParse({ ...base, seoDescription: "X".repeat(171) }).success).toBe(false);
  });
});
