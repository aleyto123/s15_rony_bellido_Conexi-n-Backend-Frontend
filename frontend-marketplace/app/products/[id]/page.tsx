import Link from "next/link";
import ProductVisual from "@/components/ProductVisual";
import { notFound } from "next/navigation";
import { formatPrice } from "@/lib/products";
import { readProducts, requireAccount } from "@/lib/session";
import type { Product } from "@/types/product";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAccount();
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) notFound();

  let product: Product | null;
  try {
    product = await readProducts<Product>("/products/" + id);
  } catch {

    return (
      <section className="panel max-w-2xl">
        <h1 className="text-2xl font-bold">No se pudo cargar el producto</h1>
        <p className="my-4">Comprueba que el backend esté en ejecución y vuelve a cargar la página.</p>
        <Link className="secondary inline-block" href="/">Volver al catálogo</Link>
      </section>
    );
  }

  if (!product) notFound();

  return (
    <>
      <Link className="mb-5 inline-block text-sm font-semibold text-indigo-900 hover:underline" href="/">← Volver al catálogo</Link>
      <article className="panel grid items-center gap-6 sm:grid-cols-2">
        <div className="detail-visual"><ProductVisual name={product.nombre} imageUrl={product.ImageUrl} /></div>
        <div>
          <h1 className="break-words text-3xl font-bold">{product.nombre}</h1>
          <p className="mt-3 text-2xl font-bold text-indigo-900">{formatPrice(product.precio)}</p>
          <p className="mt-6 break-words whitespace-pre-line text-slate-700">{product.descripcion || "Sin descripción."}</p>
        </div>
      </article>
    </>
  );
}
