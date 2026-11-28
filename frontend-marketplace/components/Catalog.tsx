"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@/lib/products";
import type { Category, Product } from "@/types/product";
import ProductVisual from "./ProductVisual";

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

export default function Catalog({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState("default");
  const [category, setCategory] = useState("");
  const search = normalize(query.trim());
  const visible = products.filter(({ nombre, descripcion, CategoryId }) =>
    (!category || String(CategoryId) === category) &&
    normalize(nombre + " " + (descripcion ?? "")).includes(search)
  );

  if (order === "ascending") visible.sort((a, b) => Number(a.precio) - Number(b.precio));
  if (order === "descending") visible.sort((a, b) => Number(b.precio) - Number(a.precio));
  if (products.length === 0) return <p className="panel">Aún no hay productos disponibles.</p>;

  return (
    <>
      <div className="catalog-controls">
        <label>
          <span className="sr-only">Buscar productos</span>
          <input className="field" type="search" placeholder="Buscar productos…" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label>
          <span className="sr-only">Filtrar por categoría</span>
          <select className="field" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">Todas las categorías</option>
            {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Ordenar productos</span>
          <select className="field" value={order} onChange={(event) => setOrder(event.target.value)}>
            <option value="default">Orden del catálogo</option>
            <option value="ascending">Precio de menor a mayor</option>
            <option value="descending">Precio de mayor a menor</option>
          </select>
        </label>
      </div>
      <p className="mb-4 mt-5 text-sm text-slate-600" aria-live="polite">{visible.length} {visible.length === 1 ? "producto" : "productos"}</p>
      {visible.length === 0 ? (
        <p className="panel">No hay productos que coincidan con tu búsqueda.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((product) => (
            <li className="product-card" key={product.id}>
              <Link href={`/products/${product.id}`} aria-label={`Ver detalle de ${product.nombre}`} className="flex h-full flex-col">
                <ProductVisual name={product.nombre} imageUrl={product.ImageUrl} />
                <div className="flex grow flex-col gap-2 p-5">
                  <h3 className="break-words text-lg font-semibold">{product.nombre}</h3>
                  {product.descripcion && <p className="line-clamp-2 break-words text-sm text-slate-600">{product.descripcion}</p>}
                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <span className="text-xl font-bold text-indigo-950">{formatPrice(product.precio)}</span>
                    <span className="card-arrow" aria-hidden="true">↗</span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
