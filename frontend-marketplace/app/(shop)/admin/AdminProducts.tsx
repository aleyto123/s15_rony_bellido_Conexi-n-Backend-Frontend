"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight, ChartNoAxesColumnIncreasing, CircleDollarSign, FileText, Filter,
  Layers, Link2, Package, Pencil, Search, Trash2
} from "lucide-react";
import CategoryBadge, { categoryStyle } from "@/components/CategoryBadge";
import ProductVisual from "@/components/ProductVisual";
import { formatPrice, productRequest } from "@/lib/products";
import type { Category, Product } from "@/types/product";

const emptyForm = { nombre: "", precio: "", descripcion: "", CategoryId: "", ImageUrl: "" };

export default function AdminProducts({ categories }: { categories: Category[] }) {
  const categoryNames = new Map(categories.map(({ id, name }) => [id, name]));
  const nameField = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [editing, setEditing] = useState<number>();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ message: string; error: boolean }>();

  useEffect(() => {
    const controller = new AbortController();
    productRequest<Product[]>(undefined, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setProducts(data);
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) setNotice({ message: error.message, error: true });
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const search = query.trim().toLocaleLowerCase("es");
  const visibleProducts = products.filter((product) =>
    (!category || String(product.CategoryId) === category) &&
    [product.nombre, categoryNames.get(product.CategoryId ?? 0)].some(
      (value) => value?.toLocaleLowerCase("es").includes(search)
    )
  );

  const totalValue = products.reduce((total, product) => total + Number(product.precio), 0);
  const usedCategories = new Set(products.map((product) => product.CategoryId).filter((id) => id !== null)).size;

  function resetForm() {
    setEditing(undefined);
    setForm(emptyForm);
  }

  function edit(product: Product) {
    setEditing(product.id);
    setForm({ nombre: product.nombre, precio: String(product.precio), descripcion: product.descripcion ?? "", CategoryId: String(product.CategoryId ?? ""), ImageUrl: product.ImageUrl ?? "" });
    setNotice(undefined);
    nameField.current?.focus();
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setNotice(undefined);
    try {
      const product = await productRequest<Product>(editing, {
        method: editing === undefined ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, nombre: form.nombre.trim(), precio: Number(form.precio), descripcion: form.descripcion.trim() || null, CategoryId: form.CategoryId ? Number(form.CategoryId) : null, ImageUrl: form.ImageUrl.trim() || null })
      });
      setProducts((current) => editing === undefined ? [...current, product] : current.map((item) => item.id === product.id ? product : item));
      setNotice({ message: editing === undefined ? "Producto creado." : "Producto actualizado.", error: false });
      resetForm();
    } catch (error) {
      setNotice({ message: (error as Error).message, error: true });
    } finally {
      setBusy(false);
    }
  }

  async function remove(product: Product) {
    if (busy || !window.confirm(`¿Eliminar «${product.nombre}»?`)) return;
    setBusy(true);
    setNotice(undefined);
    try {
      await productRequest<null>(product.id, { method: "DELETE" });
      setProducts((current) => current.filter((item) => item.id !== product.id));
      if (editing === product.id) resetForm();
      setNotice({ message: "Producto eliminado.", error: false });
    } catch (error) {
      setNotice({ message: (error as Error).message, error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="shop-hero admin-banner">
        <div className="admin-banner-copy">
          <span className="admin-hero-role"><Package aria-hidden="true" />Administrador</span>
          <h1 className="shop-page-title">Administración de productos</h1>
          <p>Gestiona el catálogo de tu minimercado, agrega productos y controla tu inventario.</p>
          {!loading && <p className="admin-product-count"><Package aria-hidden="true" />{products.length} {products.length === 1 ? "producto registrado" : "productos registrados"}</p>}
        </div>
        <div className="admin-banner-art" aria-hidden="true" />
        <dl className="admin-metrics" aria-busy={loading}>
          <div><Package aria-hidden="true" /><dt>Productos</dt><dd>{loading ? "—" : products.length}</dd></div>
          <div><Layers aria-hidden="true" /><dt>Categorías en uso</dt><dd>{loading ? "—" : usedCategories}</dd></div>
          <div><ChartNoAxesColumnIncreasing aria-hidden="true" /><dt>Valor del catálogo</dt><dd>{loading ? "—" : formatPrice(totalValue)}</dd></div>
        </dl>
      </header>
      {notice && <p className={"admin-notice" + (notice.error ? " admin-notice-error" : "")} role={notice.error ? "alert" : "status"}>{notice.message}</p>}
      <div className="admin-columns">
        <section className="shop-panel admin-panel admin-editor" aria-labelledby="editor-title">
          <header className="admin-panel-heading">
            <Package aria-hidden="true" />
            <div>
              <h2 id="editor-title" className="shop-section-title">{editing === undefined ? "Nuevo producto" : "Editar producto"}</h2>
              <p>{editing === undefined ? "Agrega un nuevo producto al catálogo" : "Actualiza los datos del producto"}</p>
            </div>
          </header>
          <form onSubmit={save}>
            <fieldset disabled={busy}>
              <label className="block text-sm font-medium" htmlFor="nombre">Nombre <span className="admin-required" aria-hidden="true">*</span>
                <span className="shop-field-icon"><Package aria-hidden="true" /><input className="field" ref={nameField} id="nombre" placeholder="Ej. Laptop Lenovo IdeaPad 3" value={form.nombre} maxLength={100} required onChange={(event) => setForm({ ...form, nombre: event.target.value })} /></span>
              </label>
              <label className="block text-sm font-medium" htmlFor="precio">Precio (S/) <span className="admin-required" aria-hidden="true">*</span>
                <span className="shop-field-icon"><CircleDollarSign aria-hidden="true" /><input className="field" id="precio" placeholder="0.00" type="number" min="0.01" max="99999999.99" step="0.01" value={form.precio} required onChange={(event) => setForm({ ...form, precio: event.target.value })} /></span>
              </label>
              <label className="block text-sm font-medium" htmlFor="descripcion">Descripción
                <span className="shop-field-icon admin-field-textarea"><FileText aria-hidden="true" /><textarea className="field" id="descripcion" placeholder="Características del producto" rows={3} value={form.descripcion} onChange={(event) => setForm({ ...form, descripcion: event.target.value })} /></span>
              </label>
              <label className="block text-sm font-medium" htmlFor="category">Categoría
                <span className="shop-field-icon"><Layers aria-hidden="true" /><select className="field" id="category" value={form.CategoryId} onChange={(event) => setForm({ ...form, CategoryId: event.target.value })}>
                  <option value="">Selecciona una categoría</option>
                  {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select></span>
              </label>
              {categories.length > 0 && (
                <div className="admin-category-shortcuts" role="group" aria-label="Seleccionar categoría del producto">
                  {categories.map(({ id, name }) => {
                    const Icon = categoryStyle(name).icon;
                    return (
                      <button type="button" key={id} aria-pressed={form.CategoryId === String(id)} onClick={() => setForm({ ...form, CategoryId: String(id) })}>
                        <Icon aria-hidden="true" />{name}
                      </button>
                    );
                  })}
                </div>
              )}
              <label className="block text-sm font-medium" htmlFor="image-url">URL de imagen (HTTPS)
                <span className="shop-field-icon"><Link2 aria-hidden="true" /><input className="field" id="image-url" placeholder="https://ejemplo.com/imagen.jpg" type="url" maxLength={2048} value={form.ImageUrl} onChange={(event) => setForm({ ...form, ImageUrl: event.target.value })} /></span>
              </label>
              <button className="shop-primary admin-submit" type="submit" disabled={loading}>
                {editing === undefined ? <Package aria-hidden="true" /> : <Pencil aria-hidden="true" />}
                {busy ? "Procesando…" : editing === undefined ? "Crear producto" : "Guardar cambios"}
                {!busy && <ArrowRight aria-hidden="true" />}
              </button>
              {editing !== undefined && <button className="secondary" type="button" onClick={resetForm}>Cancelar edición</button>}
            </fieldset>
          </form>
        </section>
        <section className="shop-panel admin-panel admin-inventory" aria-labelledby="inventory-title">
          <header className="admin-inventory-header">
            <div className="admin-panel-heading">
              <Package aria-hidden="true" />
              <div><h2 id="inventory-title" className="shop-section-title">Inventario</h2><p>Productos registrados en el minimercado</p></div>
            </div>
            <div className="admin-inventory-filters">
              <label className="admin-search shop-field-icon">
                <span className="sr-only">Buscar en inventario</span>
                <Search aria-hidden="true" />
                <input className="field" type="search" placeholder="Buscar producto…" value={query} onChange={(event) => setQuery(event.target.value)} />
              </label>
              <label className="admin-filter shop-field-icon">
                <span className="sr-only">Filtrar inventario por categoría</span>
                <Filter aria-hidden="true" />
                <select className="field" value={category} onChange={(event) => setCategory(event.target.value)}>
                  <option value="">Todas las categorías</option>
                  {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
            </div>
          </header>
          {loading ? <p className="admin-empty" role="status">Cargando productos…</p> : visibleProducts.length === 0 ? (
            <p className="admin-empty">{products.length ? "No hay coincidencias." : notice?.error ? "Lista no disponible." : "Aún no hay productos."}</p>
          ) : (
            <div className="admin-table-wrap" tabIndex={0} role="region" aria-label="Tabla de inventario">
              <table className="admin-table">
                <thead><tr><th scope="col">Producto</th><th scope="col">Categoría</th><th scope="col">Precio</th><th scope="col">Acciones</th></tr></thead>
                <tbody>
                  {visibleProducts.map((product) => {
                    const name = categoryNames.get(product.CategoryId ?? 0) ?? "Sin categoría";
                    return (
                    <tr key={product.id}>
                      <th scope="row">
                        <div className="admin-product">
                          <ProductVisual name={product.nombre} imageUrl={product.ImageUrl} />
                          <span>{product.nombre}<small>{name}</small></span>
                        </div>
                      </th>
                      <td><CategoryBadge name={name} /></td>
                      <td className="admin-price">{formatPrice(product.precio)}</td>
                      <td>
                        <div className="admin-actions">
                          <button type="button" className="secondary" disabled={busy} onClick={() => edit(product)}><Pencil aria-hidden="true" />Editar</button>
                          <button type="button" className="secondary admin-delete" disabled={busy} onClick={() => remove(product)}><Trash2 aria-hidden="true" />Eliminar</button>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
