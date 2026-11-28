import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ApiResponse, Account } from "@/types/product";

export const sessionCookie = "market_session";
const backend = (process.env.BACKEND_API_URL || "http://127.0.0.1:3001/api").replace(/\/+$/, "");

export function backendRequest(path: string, token?: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(backend + path, { ...init, headers, cache: "no-store", signal: AbortSignal.timeout(65000) });
}

export async function getAccount(token?: string): Promise<Account | null> {
  if (!token) return null;
  const response = await backendRequest("/auth/me", token);
  if (response.status === 401) return null;
  if (!response.ok) throw new Error("No se pudo comprobar la sesión.");
  const result: ApiResponse<Account> = await response.json();
  return result.success ? result.data : null;
}

export async function currentAccount() {
  return getAccount((await cookies()).get(sessionCookie)?.value);
}

export async function requireAccount(admin = false) {
  const account = await currentAccount();
  if (!account) redirect("/login");
  if (admin && account.role !== "ADMIN") redirect("/");
  return account;
}

export async function readProducts<T>(path: string): Promise<T | null> {
  const token = (await cookies()).get(sessionCookie)?.value;
  const response = await backendRequest(path, token);
  if (response.status === 401) redirect("/login");
  if (response.status === 404) return null;
  const result: ApiResponse<T> = await response.json();
  if (!response.ok || !result.success) throw new Error("No se pudieron obtener los datos.");
  return result.data;
}
