import { NextResponse } from "next/server";
import { siteConfig } from "@/lib/site";

/** Reject mutating requests whose Origin does not match SITE_URL when Origin is present. */
export function assertSameOrigin(request: Request): NextResponse | null {
  const origin = request.headers.get("origin");
  if (!origin) return null;
  try {
    const allowed = new URL(siteConfig.url).origin;
    if (origin !== allowed) {
      return NextResponse.json({ error: "Origin not allowed" }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ error: "Misconfigured SITE_URL" }, { status: 500 });
  }
  return null;
}
