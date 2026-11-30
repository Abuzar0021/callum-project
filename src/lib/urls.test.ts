import { describe, expect, it } from "vitest";
import { isSafeHttpUrl, sanitizeHttpUrl } from "@/lib/urls";

describe("url allowlist", () => {
  it("allows http(s) only", () => {
    expect(isSafeHttpUrl("https://example.com/x")).toBe(true);
    expect(isSafeHttpUrl("http://example.com")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,hi")).toBe(false);
    expect(sanitizeHttpUrl(" javascript:x ")).toBeNull();
    expect(sanitizeHttpUrl("https://ok.test")).toBe("https://ok.test");
  });
});
