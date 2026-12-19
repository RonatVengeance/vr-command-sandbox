import { NextResponse, type NextRequest } from "next/server";

const PUBLIC = ["/login", "/auth/forgot", "/privacy", "/delete-account", "/terms"];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC.some((p) => pathname === p) || pathname.startsWith("/_next") || pathname.startsWith("/brand") || pathname.startsWith("/app/") || pathname === "/manifest.webmanifest") {
    return NextResponse.next();
  }
  if (!req.cookies.get("vr_sandbox_user")) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
