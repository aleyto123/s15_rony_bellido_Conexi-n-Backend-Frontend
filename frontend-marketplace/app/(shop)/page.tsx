import { ArrowRight, Store } from "lucide-react";
import Catalog from "@/components/Catalog";
import { readProducts } from "@/lib/session";
import type { Category, Product } from "@/types/product";
import "./catalog.css";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; categoria?: string | string[] }>;
}) {
  const { q, categoria } = await searchParams;
  const [products, categories] = await Promise.all([
    readProducts<Product[]>("/products").catch(() => null),
    readProducts<Category[]>("/categories").catch(() => null)
  ]);

  const initialQuery = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const initialCategory = typeof categoria === "string" && categories?.some(({ id }) => String(id) === categoria)
    ? categoria : "";

  return (
    <>
      <section className="store-hero" aria-labelledby="store-title">
        <div className="store-hero-copy">
          <h1 id="store-title">Tecnología para<br /> tu día a día.</h1>
          <p>Explora equipos y accesorios para estudiar, trabajar y disfrutar tu tiempo libre.</p>
          <a href="#catalogo"><Store size={24} aria-hidden="true" /> Explorar catálogo <ArrowRight size={23} aria-hidden="true" /></a>
        </div>
        <div className="store-hero-image" aria-hidden="true" />
      </section>
      <section id="catalogo" className="store-catalog" aria-labelledby="catalog-title">
        <h2 id="catalog-title" className="shop-section-title">Catálogo de productos</h2>
        {products === null ? (
          <p className="shop-panel shop-empty" role="alert">No pudimos cargar el catálogo. Vuelve a cargar la página en unos momentos.</p>
        ) : <Catalog key={JSON.stringify([initialQuery, initialCategory])} products={products} categories={categories ?? []} initialQuery={initialQuery} initialCategory={initialCategory} />}
      </section>
    </>
  );
}
