import Catalog from "@/components/Catalog";
import { readProducts, requireAccount } from "@/lib/session";
import type { Category, Product } from "@/types/product";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await requireAccount();
  const [products, categories] = await Promise.all([
    readProducts<Product[]>("/products").catch(() => null),
    readProducts<Category[]>("/categories").catch(() => null)
  ]);

  return (
    <>
      <div className="catalog-backdrop" aria-hidden="true" />
      <section className="catalog-hero">
        <div className="hero-content">
          <h1>Tecnología para<br className="hidden sm:inline" /> tu día a día.</h1>
          <p>Explora equipos y accesorios para estudiar, trabajar y disfrutar tu tiempo libre.</p>
          <a className="hero-action" href="#catalogo">Explorar catálogo <span aria-hidden="true">↓</span></a>
        </div>
      </section>
      <section id="catalogo" className="mt-10 scroll-mt-6 sm:mt-14" aria-labelledby="catalog-title">
        <h2 id="catalog-title" className="mb-5 text-3xl font-bold tracking-tight">Catálogo de productos</h2>
        {products === null ? (
          <p className="panel" role="alert">No pudimos cargar el catálogo. Inicia el backend y vuelve a cargar la página.</p>
        ) : <Catalog products={products} categories={categories ?? []} />}
      </section>
    </>
  );
}
