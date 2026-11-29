import { ArrowLeft, ArrowRight, ChevronRight, FileText, LayoutGrid, Package, Search, UserRound } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import CategoryBadge from "@/components/CategoryBadge";
import ProductVisual from "@/components/ProductVisual";
import { formatPrice } from "@/lib/products";
import { readProducts, requireAccount } from "@/lib/session";
import type { Category, Product } from "@/types/product";
import ProductGallery from "./ProductGallery";
import "./product-detail.css";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const account = await requireAccount();
  const { id } = await params;
  if (!/^[1-9]d*$/.test(id) || Number(id) > 2147483647) notFound();

  let product: Product | null;
  try {
    product = await readProducts<Product>("/products/" + id);
  } catch {
    return (
      <section className="shop-panel shop-empty max-w-2xl">
        <h1 className="text-2xl font-bold">No se pudo cargar el producto</h1>
        <p className="my-4">Vuelve a cargar la página en unos momentos.</p>
        <Link className="secondary inline-block" href="/">Volver al catálogo</Link>
      </section>
    );
  }

  if (!product) notFound();
  const [categories, catalog] = await Promise.all([
    product.CategoryId === null ? [] : readProducts<Category[]>("/categories").catch(() => null),
    readProducts<Product[]>("/products").catch(() => null),
  ]);
  const category = categories?.find(({ id }) => id === product.CategoryId);
  const categoryHref = category ? `/?categoria=${category.id}#catalogo` : "/#catalogo";
  const otherProducts = (catalog ?? []).filter(({ id }) => id !== product.id);
  const sameCategory = category ? otherProducts.filter(({ CategoryId }) => CategoryId === category.id) : [];
  const suggestions = (sameCategory.length ? sameCategory : otherProducts).slice(0, 3);
  const price = formatPrice(product.precio);

  return (
    <div className="product-detail">
      <div className="product-topbar">
        <Link href="/" className="product-topbar-link"><LayoutGrid aria-hidden="true" /><span>Catálogo</span></Link>
        <form className="product-search" action="/#catalogo">
          <label className="sr-only" htmlFor="detail-search">Buscar productos</label>
          <input className="field" id="detail-search" name="q" type="search" maxLength={100} placeholder="Buscar productos…" required />
          <button type="submit" aria-label="Buscar"><Search size={18} aria-hidden="true" /></button>
        </form>
        <span className="product-viewer"><UserRound size={18} aria-hidden="true" /><span>{account.role === "ADMIN" ? "Administrador" : "Cliente"}</span></span>
      </div>

      <nav className="product-breadcrumb" aria-label="Ruta del producto">
        <Link className="product-back" href="/#catalogo"><ArrowLeft size={18} aria-hidden="true" /><span>Volver al catálogo</span></Link>
        <ol>
          <li><Link href="/">Catálogo</Link></li>
          {category && <li><ChevronRight aria-hidden="true" /><Link href={categoryHref}>{category.name}</Link></li>}
          <li><ChevronRight aria-hidden="true" /><span aria-current="page">{product.nombre}</span></li>
        </ol>
      </nav>

      <div className="product-feature">
        <ProductGallery name={product.nombre} imageUrl={product.ImageUrl} />
        <section className="shop-panel product-summary" aria-labelledby="product-title">
          {category && <CategoryBadge name={category.name} href={categoryHref} />}
          <h1 id="product-title" className="shop-page-title">{product.nombre}</h1>
          {product.descripcion?.trim() && <p className="product-summary-description">{product.descripcion.trim()}</p>}
          <p className="product-summary-price">{price}</p>
          <Link className="shop-primary product-summary-action" href={categoryHref}>
            <LayoutGrid size={19} aria-hidden="true" />
            <span>{category ? "Ver más de " + category.name : "Explorar el catálogo"}</span>
            <ArrowRight size={19} aria-hidden="true" />
          </Link>
        </section>
      </div>

      <nav className="product-section-links" aria-label="Secciones del producto">
        <a href="#product-description"><FileText size={17} aria-hidden="true" /><span>Descripción</span></a>
        <a href="#product-sheet"><Package size={17} aria-hidden="true" /><span>Ficha</span></a>
        {suggestions.length > 0 && <a href="#related-products"><LayoutGrid size={17} aria-hidden="true" /><span>Más productos</span></a>}
      </nav>
      <div className="product-information">
        <section className="shop-panel product-info-card" aria-labelledby="product-description">
          <h2 className="shop-section-title" id="product-description"><FileText aria-hidden="true" />Descripción del producto</h2>
          <p>{product.descripcion?.trim() || "Este producto aún no tiene descripción."}</p>
        </section>

        <section className="shop-panel product-info-card" aria-labelledby="product-sheet">
          <h2 className="shop-section-title" id="product-sheet"><Package aria-hidden="true" />Ficha del producto</h2>
          <dl className="product-facts">
            <div><dt>Código</dt><dd>#{product.id}</dd></div>
            <div><dt>Categoría</dt><dd>{category?.name ?? "Sin categoría"}</dd></div>
          </dl>
        </section>

        {suggestions.length > 0 && (
          <section className="shop-panel product-info-card product-related" aria-labelledby="related-products">
            <h2 className="shop-section-title" id="related-products"><LayoutGrid aria-hidden="true" />{sameCategory.length ? "De la misma categoría" : "Más productos"}</h2>
            <ul>
              {suggestions.map((item) => (
                <li key={item.id}>
                  <Link href={`/products/${item.id}`}>
                    <ProductVisual name={item.nombre} imageUrl={item.ImageUrl} />
                    <span><strong>{item.nombre}</strong><small>{formatPrice(item.precio)}</small></span>
                    <ChevronRight size={17} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
