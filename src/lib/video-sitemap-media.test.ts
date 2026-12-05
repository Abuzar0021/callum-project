import { afterEach, describe, expect, it } from "vitest";
import {
  VIDEO_SITEMAP_CONTENT_HOSTS_ENV,
  buildVideoSitemapEntry,
  escapeXml,
  parseContentHostAllowlist,
  renderVideoSitemapXml,
  resolveContentLoc,
  resolvePlayerLoc,
  resolveThumbnailLoc,
} from "@/lib/video-sitemap-media";

const absoluteUrl = (path: string) =>
  `https://preview-host.example${path.startsWith("/") ? path : `/${path}`}`;

afterEach(() => {
  delete process.env[VIDEO_SITEMAP_CONTENT_HOSTS_ENV];
});

describe("parseContentHostAllowlist", () => {
  it("fails closed when env is absent or empty", () => {
    expect(parseContentHostAllowlist(undefined).size).toBe(0);
    expect(parseContentHostAllowlist("").size).toBe(0);
    expect(parseContentHostAllowlist("   ").size).toBe(0);
  });

  it("accepts hostname-only entries and rejects URL-like fragments", () => {
    const hosts = parseContentHostAllowlist(
      "cdn.example.com, https://bad.example, media.example.net/path, user@host, .leading, trailing.",
    );
    expect([...hosts].sort()).toEqual(["cdn.example.com"]);
  });
});

describe("resolveContentLoc", () => {
  const allow = new Set(["cdn.example.com", "media.example.net"]);

  it("accepts HTTPS direct MP4 and WebM on allowlisted hosts", () => {
    expect(resolveContentLoc("https://cdn.example.com/a/clip.mp4", allow)).toBe(
      "https://cdn.example.com/a/clip.mp4",
    );
    expect(resolveContentLoc("https://media.example.net/b/clip.WEBM", allow)).toBe(
      "https://media.example.net/b/clip.WEBM",
    );
  });

  it("rejects unknown host, HTTP, credentials, ports, and unsupported extensions", () => {
    expect(resolveContentLoc("https://evil.example/clip.mp4", allow)).toBeNull();
    expect(resolveContentLoc("http://cdn.example.com/clip.mp4", allow)).toBeNull();
    expect(
      resolveContentLoc("https://user:pass@cdn.example.com/clip.mp4", allow),
    ).toBeNull();
    expect(resolveContentLoc("https://cdn.example.com:8443/clip.mp4", allow)).toBeNull();
    expect(resolveContentLoc("https://cdn.example.com/clip.m3u8", allow)).toBeNull();
    expect(resolveContentLoc("https://cdn.example.com/clip.mp4?x=1", allow)).toBe(
      "https://cdn.example.com/clip.mp4?x=1",
    );
  });

  it("fails closed when allowlist is empty (env absent)", () => {
    expect(resolveContentLoc("https://cdn.example.com/clip.mp4", new Set())).toBeNull();
  });

  it("does not treat relative or non-URL stream paths as content_loc", () => {
    expect(resolveContentLoc("/media/licensed/clip.mp4", allow)).toBeNull();
    expect(resolveContentLoc("not a url", allow)).toBeNull();
  });
});

describe("resolvePlayerLoc", () => {
  it("emits player_loc only for proven YouTube/Vimeo embeds", () => {
    expect(resolvePlayerLoc("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "https://www.youtube.com/embed/dQw4w9WgXcQ?enablejsapi=1&rel=0&modestbranding=1&mute=1",
    );
    expect(resolvePlayerLoc("https://vimeo.com/123456789")).toBe(
      "https://player.vimeo.com/video/123456789?muted=1",
    );
  });

  it("does not invent player_loc from a generic MP4 streamUrl", () => {
    expect(resolvePlayerLoc("https://cdn.example.com/clip.mp4")).toBeNull();
    expect(resolvePlayerLoc("/media/licensed/clip.mp4")).toBeNull();
  });
});

describe("resolveThumbnailLoc + XML escaping", () => {
  it("normalizes safe relative thumbnails against canonical origin", () => {
    expect(resolveThumbnailLoc("/media/licensed/thumb.jpg", absoluteUrl)).toBe(
      "https://preview-host.example/media/licensed/thumb.jpg",
    );
  });

  it("accepts HTTPS absolute thumbnails and rejects unsafe values", () => {
    expect(resolveThumbnailLoc("https://img.example/t.jpg", absoluteUrl)).toBe(
      "https://img.example/t.jpg",
    );
    expect(resolveThumbnailLoc("http://img.example/t.jpg", absoluteUrl)).toBeNull();
    expect(resolveThumbnailLoc("//evil.example/t.jpg", absoluteUrl)).toBeNull();
    expect(resolveThumbnailLoc("/media/../secret.jpg", absoluteUrl)).toBeNull();
  });

  it("XML-escapes page URL, thumbnail, locator, title and description", () => {
    const entry = buildVideoSitemapEntry(
      {
        slug: 'a&b<"x">',
        title: 'Title & "Quote" <Tag>',
        description: "Desc <em> & 'apos'",
        thumbnailUrl: "https://img.example/t.jpg?a=1&b=2",
        streamUrl: "https://cdn.example.com/clip.mp4?x=1&y=2",
        durationSeconds: 9,
        publishedAt: new Date("2026-01-01T00:00:00.000Z"),
      },
      absoluteUrl,
      new Set(["cdn.example.com"]),
    );
    expect(entry).not.toBeNull();
    const xml = renderVideoSitemapXml([entry!]);
    expect(xml).toContain("<video:title>Title &amp; &quot;Quote&quot; &lt;Tag&gt;</video:title>");
    expect(xml).toContain(
      "<video:description>Desc &lt;em&gt; &amp; &apos;apos&apos;</video:description>",
    );
    expect(xml).toContain(
      '<loc>https://preview-host.example/video/a&amp;b&lt;&quot;x&quot;&gt;</loc>',
    );
    expect(xml).toContain(
      "<video:content_loc>https://cdn.example.com/clip.mp4?x=1&amp;y=2</video:content_loc>",
    );
    expect(xml).toContain(
      "<video:thumbnail_loc>https://img.example/t.jpg?a=1&amp;b=2</video:thumbnail_loc>",
    );
    expect(escapeXml(`&<>"'`)).toBe("&amp;&lt;&gt;&quot;&apos;");
  });
});

describe("buildVideoSitemapEntry filtering", () => {
  it("omits rows with neither content_loc nor player_loc", () => {
    expect(
      buildVideoSitemapEntry(
        {
          slug: "no-locator",
          title: "No locator",
          streamUrl: "https://unknown.example/clip.mp4",
        },
        absoluteUrl,
        new Set(["cdn.example.com"]),
      ),
    ).toBeNull();

    expect(
      buildVideoSitemapEntry(
        {
          slug: "no-stream",
          title: "No stream",
          streamUrl: null,
        },
        absoluteUrl,
        new Set(["cdn.example.com"]),
      ),
    ).toBeNull();
  });

  it("omits otherwise valid video locators when the thumbnail is missing or unsafe", () => {
    expect(
      buildVideoSitemapEntry(
        {
          slug: "missing-thumbnail",
          title: "Missing thumbnail",
          streamUrl: "https://cdn.example.com/clip.mp4",
        },
        absoluteUrl,
        new Set(["cdn.example.com"]),
      ),
    ).toBeNull();

    expect(
      buildVideoSitemapEntry(
        {
          slug: "unsafe-thumbnail",
          title: "Unsafe thumbnail",
          streamUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          thumbnailUrl: "//untrusted.example/thumb.jpg",
        },
        absoluteUrl,
      ),
    ).toBeNull();
  });

  it("emits content_loc for allowlisted MP4 without inventing player_loc", () => {
    const entry = buildVideoSitemapEntry(
      {
        slug: "direct",
        title: "Direct",
        streamUrl: "https://cdn.example.com/clip.mp4",
        thumbnailUrl: "/thumbs/a.jpg",
      },
      absoluteUrl,
      new Set(["cdn.example.com"]),
    );
    expect(entry?.contentLoc).toBe("https://cdn.example.com/clip.mp4");
    expect(entry?.playerLoc).toBeNull();
  });

  it("emits player_loc for YouTube without content_loc", () => {
    const entry = buildVideoSitemapEntry(
      {
        slug: "yt",
        title: "YT",
        streamUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        thumbnailUrl: "https://img.example/youtube-thumb.jpg",
      },
      absoluteUrl,
    );
    expect(entry?.contentLoc).toBeNull();
    expect(entry?.playerLoc).toContain("youtube.com/embed/");
    expect(entry?.thumbnailLoc).toBe("https://img.example/youtube-thumb.jpg");
  });
});
