"use client";

import { useEffect, useState, type FormEvent } from "react";
import { formatPrice, productRequest } from "@/lib/products";
import type { Category, Product } from "@/types/product";

const emptyForm = { nombre: "", precio: "", descripcion: "", CategoryId: "", ImageUrl: "" };

export default function AdminProducts({ categories }: { categories: Category[] }) {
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

  function resetForm() {
    setEditing(undefined);
    setForm(emptyForm);
  }

  function edit(product: Product) {
    setEditing(product.id);
    setForm({ nombre: product.nombre, precio: String(product.precio), descripcion: product.descripcion ?? "", CategoryId: String(product.CategoryId ?? ""), ImageUrl: product.ImageUrl ?? "" });
    setNotice(undefined);
    document.getElementById("nombre")?.focus();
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
      <h1 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">Administración de productos</h1>
      {notice && (
        <p className={`mb-5 rounded-lg border p-3 text-sm ${notice.error ? "border-red-200 bg-red-50 text-red-900" : "border-indigo-200 bg-indigo-50 text-indigo-950"}`} role={notice.error ? "alert" : "status"}>
          {notice.message}
        </p>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <form className="panel space-y-4" onSubmit={save}>
          <h2 className="text-xl font-semibold">{editing === undefined ? "Nuevo producto" : "Editar producto"}</h2>
          <fieldset disabled={busy} className="space-y-4">
            <label className="block text-sm font-medium" htmlFor="nombre">Nombre
              <input className="field" id="nombre" value={form.nombre} maxLength={100} required onChange={(event) => setForm({ ...form, nombre: event.target.value })} />
            </label>
            <label className="block text-sm font-medium" htmlFor="precio">Precio (S/)
              <input className="field" id="precio" type="number" min="0.01" max="99999999.99" step="0.01" value={form.precio} required onChange={(event) => setForm({ ...form, precio: event.target.value })} />
            </label>
            <label className="block text-sm font-medium" htmlFor="descripcion">Descripción
              <textarea className="field" id="descripcion" rows={3} value={form.descripcion} onChange={(event) => setForm({ ...form, descripcion: event.target.value })} />
            </label>
            <label className="block text-sm font-medium" htmlFor="category">Categoría
              <select className="field" id="category" value={form.CategoryId} onChange={(event) => setForm({ ...form, CategoryId: event.target.value })}>
                <option value="">Sin categoría</option>
                {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium" htmlFor="image-url">URL de imagen (HTTPS)
              <input className="field" id="image-url" type="url" maxLength={2048} value={form.ImageUrl} onChange={(event) => setForm({ ...form, ImageUrl: event.target.value })} />
            </label>
            <div className="flex flex-wrap gap-2">
              <button className="action" type="submit" disabled={loading}>{editing === undefined ? "Crear producto" : "Guardar cambios"}</button>
              {editing !== undefined && <button className="secondary" type="button" onClick={resetForm}>Cancelar</button>}
            </div>
          </fieldset>
        </form>
        <section className="panel">
          <h2 className="text-xl font-semibold">Productos registrados</h2>
          {loading ? <p className="mt-4">Cargando productos…</p> : products.length === 0 ? (
            <p className="mt-4 text-slate-600">{notice?.error ? "Lista no disponible." : "Aún no hay productos."}</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-200">
              {products.map((product) => (
                <li className="flex flex-wrap items-center justify-between gap-3 py-4" key={product.id}>
                  <div className="min-w-0">
                    <p className="break-words font-medium">{product.nombre}</p>
                    <p className="text-sm text-slate-600">ID {product.id} · {formatPrice(product.precio)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" className="secondary" disabled={busy} onClick={() => edit(product)}>Editar</button>
                    <button type="button" className="secondary text-red-800" disabled={busy} onClick={() => remove(product)}>Eliminar</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
