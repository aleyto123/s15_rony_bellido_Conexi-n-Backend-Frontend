import { NextRequest, NextResponse } from "next/server";
import { backendRequest, sessionCookie } from "@/lib/session";
import type { Account, ApiResponse } from "@/types/product";

const authRoutes = new Set(["auth/login", "auth/register", "auth/logout", "auth/me"]);
type Context = { params: Promise<{ path: string[] }> };

function errorResponse(message: string, status: number) {
  return NextResponse.json({ success: false, message, data: null }, { status });
}

async function forward(request: NextRequest, { params }: Context) {
  const { path } = await params;
  const route = path.join("/");
  if (!authRoutes.has(route) && !/^(?:categories|products(?:\/[1-9]\d*)?)$/.test(route)) {
    return errorResponse("Ruta no encontrada.", 404);
  }

  const write = request.method !== "GET";
  if (write) {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    const origins = new Set([
      request.nextUrl.origin,
      process.env.APP_ORIGIN,
      process.env.VERCEL_URL && "https://" + process.env.VERCEL_URL,
      process.env.VERCEL_PROJECT_PRODUCTION_URL && "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL,
      !process.env.VERCEL && host && "http://" + host
    ]);
    if (!origin || !origins.has(origin) || request.headers.get("sec-fetch-site") === "cross-site") {
      return errorResponse("Origen no permitido.", 403);
    }
  }
  const token = request.cookies.get(sessionCookie)?.value;
  try {
    const contentType = request.headers.get("content-type");
    const upstream = await backendRequest("/" + route, token, {
      method: request.method,
      headers: contentType ? { "Content-Type": contentType } : {},
      body: write && contentType ? await request.text() : undefined
    });
    const payload = await upstream.json();

    if (upstream.ok && (route === "auth/login" || route === "auth/register")) {
      const result = payload as ApiResponse<{ user: Account; token: string; maxAge: number }>;
      if (!result.success) return errorResponse("Respuesta inesperada del servidor.", 502);
      const { user, token, maxAge } = result.data;
      const response = NextResponse.json({ success: true, message: result.message, data: user }, { status: upstream.status });
      response.cookies.set(sessionCookie, token, {
        httpOnly: true, sameSite: "lax", secure: Boolean(process.env.VERCEL) || request.nextUrl.protocol === "https:", path: "/", maxAge
      });
      response.headers.set("Cache-Control", "no-store");
      return response;
    }

    const response = NextResponse.json(payload, {
      status: upstream.status,
      headers: { "Cache-Control": "no-store" }
    });
    if (route === "auth/logout" && (upstream.ok || upstream.status === 401)) {
      response.cookies.delete(sessionCookie);
    }
    return response;
  } catch {
    return errorResponse("El backend no está disponible. Inténtalo de nuevo.", 502);
  }
}

export { forward as GET, forward as POST, forward as PUT, forward as DELETE };
