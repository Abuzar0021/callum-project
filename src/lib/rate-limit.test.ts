import { describe, expect, it } from "vitest";
import { clientIp, rateLimit } from "@/lib/rate-limit";

describe("rateLimit", () => {
  it("blocks after the configured limit", () => {
    const key = `test-${Date.now()}-${Math.random()}`;
    expect(rateLimit({ key, limit: 2, windowMs: 60_000 }).ok).toBe(true);
    expect(rateLimit({ key, limit: 2, windowMs: 60_000 }).ok).toBe(true);
    expect(rateLimit({ key, limit: 2, windowMs: 60_000 }).ok).toBe(false);
  });
});

describe("clientIp", () => {
  it("ignores forwarded headers unless TRUST_PROXY=1", () => {
    const prev = process.env.TRUST_PROXY;
    delete process.env.TRUST_PROXY;
    const req = new Request("http://localhost/api/report", {
      headers: { "x-forwarded-for": "1.2.3.4" },
    });
    expect(clientIp(req)).toBe("direct");

    process.env.TRUST_PROXY = "1";
    expect(clientIp(req)).toBe("1.2.3.4");

    if (prev === undefined) delete process.env.TRUST_PROXY;
    else process.env.TRUST_PROXY = prev;
  });
});
