import { NextResponse } from "next/server";
import { createSession, verifyCredentials } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    const limited = rateLimit({
      key: `login:${ip}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!limited.ok) {
      return NextResponse.json(
        { error: "Too many login attempts. Try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(limited.retryAfterSec) },
        },
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid credentials payload" }, { status: 400 });
    }

    const emailLimited = rateLimit({
      key: `login-email:${parsed.data.email.toLowerCase()}`,
      limit: 8,
      windowMs: 15 * 60 * 1000,
    });
    if (!emailLimited.ok) {
      return NextResponse.json(
        { error: "Too many login attempts for this account." },
        {
          status: 429,
          headers: { "Retry-After": String(emailLimited.retryAfterSec) },
        },
      );
    }

    const user = await verifyCredentials(parsed.data.email, parsed.data.password);
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    if (user.role !== "ADMIN" && user.role !== "EDITOR") {
      return NextResponse.json({ error: "Insufficient role" }, { status: 403 });
    }

    await createSession({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
