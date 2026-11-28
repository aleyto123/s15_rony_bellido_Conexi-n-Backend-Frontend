import type { ApiResponse } from "@/types/product";

const apiUrl = "/api";

export class ProductApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

export async function productRequest<T>(id?: string | number, options: RequestInit = {}) {
  const path = id === undefined ? "/products" : "/products/" + encodeURIComponent(id);
  let response: Response;

  try {
    response = await fetch(apiUrl + path, { ...options, cache: "no-store" });
  } catch {
    throw new Error("No se pudo conectar con el backend. Comprueba que esté en ejecución.");
  }

  const result: ApiResponse<T> | null = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    throw new ProductApiError(response.status, result?.message || "El backend devolvió una respuesta inesperada.");
  }
  return result.data;
}

export function formatPrice(price: number | string) {
  return new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(Number(price));
}
