import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE = "callum_admin_session";

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) return null;
  return new TextEncoder().encode(secret);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/admin")) return NextResponse.next();
  if (pathname === "/admin/login") return NextResponse.next();

  const token = request.cookies.get(COOKIE)?.value;
  const key = secretKey();
  if (!token || !key) {
    const login = new URL("/admin/login", request.url);
    return NextResponse.redirect(login);
  }

  try {
    const { payload } = await jwtVerify(token, key);
    const role = String(payload.role ?? "");
    if (role !== "ADMIN" && role !== "EDITOR") {
      const login = new URL("/admin/login", request.url);
      return NextResponse.redirect(login);
    }
    return NextResponse.next();
  } catch {
    const login = new URL("/admin/login", request.url);
    return NextResponse.redirect(login);
  }
}

export const config = {
  matcher: ["/admin/:path*"],
};
