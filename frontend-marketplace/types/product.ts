export interface Product {
  id: number;
  nombre: string;
  precio: number | string;
  descripcion: string | null;
  CategoryId: number | null;
  ImageUrl: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type ApiResponse<T> =
  | { success: true; message: string; data: T }
  | { success: false; message: string; data: null };

export interface Category {
  id: number;
  name: string;
}

export interface Account {
  email: string;
  role: "CUSTOMER" | "ADMIN";
}
