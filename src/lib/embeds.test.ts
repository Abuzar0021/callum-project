import { describe, expect, it } from "vitest";
import { parseExternalSource } from "@/lib/embeds";

describe("parseExternalSource", () => {
  it("accepts library slugs", () => {
    expect(parseExternalSource("amber-room-study")).toEqual({
      kind: "library",
      videoSlug: "amber-room-study",
    });
  });

  it("parses YouTube watch, embed, shorts, and youtu.be on approved hosts", () => {
    const watch = parseExternalSource("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(watch.kind).toBe("youtube");
    if (watch.kind === "youtube") {
      expect(watch.videoId).toBe("dQw4w9WgXcQ");
      expect(watch.embedUrl).toContain("https://www.youtube.com/embed/dQw4w9WgXcQ");
      expect(watch.embedUrl).toContain("mute=1");
    }

    const embed = parseExternalSource("https://youtube.com/embed/dQw4w9WgXcQ");
    expect(embed.kind).toBe("youtube");
    if (embed.kind === "youtube") expect(embed.videoId).toBe("dQw4w9WgXcQ");

    const shorts = parseExternalSource("https://m.youtube.com/shorts/dQw4w9WgXcQ");
    expect(shorts.kind).toBe("youtube");
    if (shorts.kind === "youtube") expect(shorts.videoId).toBe("dQw4w9WgXcQ");

    const short = parseExternalSource("https://youtu.be/dQw4w9WgXcQ");
    expect(short.kind).toBe("youtube");
    if (short.kind === "youtube") {
      expect(short.videoId).toBe("dQw4w9WgXcQ");
      expect(short.embedUrl).toContain("mute=1");
    }
  });

  it("parses Vimeo watch and player forms on approved hosts with muted startup", () => {
    const plain = parseExternalSource("https://vimeo.com/123456789");
    expect(plain.kind).toBe("vimeo");
    if (plain.kind === "vimeo") {
      expect(plain.videoId).toBe("123456789");
      expect(plain.embedUrl).toBe("https://player.vimeo.com/video/123456789?muted=1");
    }

    const nested = parseExternalSource("https://www.vimeo.com/video/987654321");
    expect(nested.kind).toBe("vimeo");
    if (nested.kind === "vimeo") expect(nested.videoId).toBe("987654321");

    const player = parseExternalSource("https://player.vimeo.com/video/555666777");
    expect(player.kind).toBe("vimeo");
    if (player.kind === "vimeo") {
      expect(player.videoId).toBe("555666777");
      expect(player.embedUrl).toContain("muted=1");
    }
  });

  it("rejects deceptive hosts that only mention youtube/vimeo in the path", () => {
    for (const input of [
      "https://attacker.example/youtube.com/watch?v=AbCdEf12345",
      "https://attacker.example/vimeo.com/123456",
      "https://evil.test/embed/youtube.com/embed/dQw4w9WgXcQ",
    ]) {
      const r = parseExternalSource(input);
      expect(r.kind).toBe("unsupported");
    }
  });

  it("rejects lookalike hostnames that are not exact allowlist entries", () => {
    for (const input of [
      "https://youtube.com.attacker.example/watch?v=dQw4w9WgXcQ",
      "https://notyoutube.com/watch?v=dQw4w9WgXcQ",
      "https://vimeo.com.attacker.example/123456789",
      "https://player.vimeo.com.evil.test/video/123456789",
    ]) {
      const r = parseExternalSource(input);
      expect(r.kind).toBe("unsupported");
    }
  });

  it("rejects credentials, non-HTTPS, and unexpected ports", () => {
    expect(
      parseExternalSource("https://user:pass@www.youtube.com/watch?v=dQw4w9WgXcQ").kind,
    ).toBe("unsupported");
    expect(parseExternalSource("http://www.youtube.com/watch?v=dQw4w9WgXcQ").kind).toBe(
      "unsupported",
    );
    expect(
      parseExternalSource("https://www.youtube.com:8443/watch?v=dQw4w9WgXcQ").kind,
    ).toBe("unsupported");
    expect(parseExternalSource("https://vimeo.com:8443/123456789").kind).toBe("unsupported");
  });

  it("rejects adult tube hosts honestly", () => {
    const r = parseExternalSource("https://www.pornhub.com/view_video.php?viewkey=abc");
    expect(r.kind).toBe("unsupported");
    expect(parseExternalSource("https://www.xvideos.com/video123/x").kind).toBe("unsupported");
  });
});
