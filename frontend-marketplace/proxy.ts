import { NextRequest, NextResponse } from "next/server";
import { getAccount, sessionCookie } from "@/lib/session";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return NextResponse.redirect(new URL("/login", request.url));

  if (request.nextUrl.pathname === "/admin" || request.nextUrl.pathname.startsWith("/admin/")) {
    try {
      const account = await getAccount(token);
      if (!account) return NextResponse.redirect(new URL("/login", request.url));
      if (account.role !== "ADMIN") return NextResponse.redirect(new URL("/", request.url));
    } catch {
      return NextResponse.next();
    }
  }
  return NextResponse.next();
}

export const config = { matcher: ["/", "/products/:path*", "/admin/:path*"] };
