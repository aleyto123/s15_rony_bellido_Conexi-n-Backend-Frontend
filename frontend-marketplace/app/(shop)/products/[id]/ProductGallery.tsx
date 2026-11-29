"use client";

import { Maximize2, X } from "lucide-react";
import { useRef } from "react";
import ProductVisual, { hasProductVisual } from "@/components/ProductVisual";

export default function ProductGallery({ name, imageUrl }: { name: string; imageUrl?: string | null }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const hasVisual = hasProductVisual(name, imageUrl);

  return (
    <section className="shop-panel product-gallery" aria-label="Imagen del producto">
      {hasVisual && (
        <div className="product-gallery-rail" aria-hidden="true">
          <ProductVisual name={name} imageUrl={imageUrl} />
        </div>
      )}
      <div className="shop-product-art product-gallery-stage" data-illustration={!imageUrl && hasVisual}>
        <ProductVisual name={name} imageUrl={imageUrl} />
        {hasVisual ? (
          <button
            type="button"
            className="product-gallery-zoom"
            aria-label="Ampliar imagen"
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
          >
            <Maximize2 size={21} aria-hidden="true" />
          </button>
        ) : <p className="product-gallery-missing">Imagen no disponible</p>}
      </div>
      {hasVisual && (
        <dialog ref={dialog} className="product-gallery-dialog" aria-labelledby="product-image-title">
          <div className="product-gallery-dialog-header">
            <h2 id="product-image-title">{name}</h2>
            <button type="button" aria-label="Cerrar imagen ampliada" onClick={() => dialog.current?.close()}>
              <X size={23} aria-hidden="true" />
            </button>
          </div>
          <div className="shop-product-art product-gallery-enlarged" data-illustration={!imageUrl}>
            <ProductVisual name={name} imageUrl={imageUrl} />
          </div>
        </dialog>
      )}
    </section>
  );
}
