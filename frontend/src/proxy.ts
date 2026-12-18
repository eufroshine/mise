import { NextRequest, NextResponse } from "next/server";

// Hanya cek keberadaan cookie. Otorisasi sebenarnya dilakukan Laravel di setiap request.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin")) {
    if (pathname !== "/admin/login" && !req.cookies.has("mise_admin")) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
  } else if (!req.cookies.has("mise_session")) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

export const config = { matcher: ["/admin/:path*", "/account/:path*", "/onboarding/:path*"] };