"use client";

import { ArrowDownUp, ArrowRight, ChevronDown, Layers, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@/lib/products";
import type { Category, Product } from "@/types/product";
import ProductVisual from "./ProductVisual";

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

export default function Catalog({
  products, categories, initialQuery = "", initialCategory = "",
}: {
  products: Product[];
  categories: Category[];
  initialQuery?: string;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [order, setOrder] = useState("default");
  const [category, setCategory] = useState(initialCategory);
  const search = normalize(query.trim());
  const visible = products.filter(({ nombre, descripcion, CategoryId }) =>
    (!category || String(CategoryId) === category) &&
    normalize(nombre + " " + (descripcion ?? "")).includes(search)
  );

  if (order === "ascending") visible.sort((a, b) => Number(a.precio) - Number(b.precio));
  if (order === "descending") visible.sort((a, b) => Number(b.precio) - Number(a.precio));
  if (products.length === 0) return <p className="shop-panel shop-empty">Aún no hay productos disponibles.</p>;

  return (
    <>
      <div className="store-toolbar">
        <label className="shop-field-icon catalog-control">
          <span className="sr-only">Buscar productos</span>
          <Search aria-hidden="true" />
          <input className="field" type="search" placeholder="Buscar productos…" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label className="shop-field-icon catalog-control">
          <span className="sr-only">Filtrar por categoría</span>
          <Layers aria-hidden="true" />
          <select className="field" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">Todas las categorías</option>
            {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
          <ChevronDown className="catalog-control-chevron" aria-hidden="true" />
        </label>
        <label className="shop-field-icon catalog-control">
          <span className="sr-only">Ordenar productos</span>
          <ArrowDownUp aria-hidden="true" />
          <select className="field" value={order} onChange={(event) => setOrder(event.target.value)}>
            <option value="default">Orden del catálogo</option>
            <option value="ascending">Precio de menor a mayor</option>
            <option value="descending">Precio de mayor a menor</option>
          </select>
          <ChevronDown className="catalog-control-chevron" aria-hidden="true" />
        </label>
      </div>
      <p className="catalog-count" aria-live="polite">{visible.length} {visible.length === 1 ? "producto" : "productos"}</p>
      {visible.length === 0 ? (
        <div className="shop-panel shop-empty space-y-3">
          <p>No hay productos que coincidan con tu búsqueda.</p>
          <button className="secondary" type="button" onClick={() => { setQuery(""); setCategory(""); }}>Limpiar filtros</button>
        </div>
      ) : (
        <ul className="store-product-grid">
          {visible.map((product) => {
            return (
              <li className="shop-product-art store-product" key={product.id}>
                <Link href={`/products/${product.id}`} aria-label={`Ver detalle de ${product.nombre}`} className="flex h-full flex-col">
                  <ProductVisual name={product.nombre} imageUrl={product.ImageUrl} />
                  <div className="store-product-info">
                    <h3 className="break-words text-lg font-semibold">{product.nombre}</h3>
                    {product.descripcion && <p className="line-clamp-2 break-words text-sm text-slate-600">{product.descripcion}</p>}
                    <div className="store-product-bottom">
                      <span className="text-xl font-bold text-sky-950">{formatPrice(product.precio)}</span>
                      <span className="shop-card-link" aria-hidden="true"><ArrowRight size={21} /></span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
