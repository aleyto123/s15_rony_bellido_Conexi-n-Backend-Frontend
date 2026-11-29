import { readProducts, requireAccount } from "@/lib/session";
import type { Category } from "@/types/product";
import AdminProducts from "./AdminProducts";
import "./admin.css";

export default async function AdminPage() {
  await requireAccount(true);
  const categories = await readProducts<Category[]>("/categories").catch(() => []);
  return <AdminProducts categories={categories ?? []} />;
}
