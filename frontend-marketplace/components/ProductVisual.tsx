const illustrations = [
  { pattern: /laptop|notebook|ideapad|portátil/i, style: "art-laptop" },
  { pattern: /mouse|ratón/i, style: "art-mouse" },
  { pattern: /monitor/i, style: "art-monitor" },
  { pattern: /teclado|keyboard/i, style: "art-keyboard" },
  { pattern: /audífonos|auriculares|headphones/i, style: "art-headphones" },
  { pattern: /smartwatch|mi band|reloj/i, style: "art-watch" },
];

export function hasProductVisual(name: string, imageUrl?: string | null) {
  return Boolean(imageUrl) || illustrations.some(({ pattern }) => pattern.test(name));
}

export default function ProductVisual({ name, imageUrl }: { name: string; imageUrl?: string | null }) {
  if (imageUrl) {
    return (
      <div className="product-visual" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- URLs HTTPS configuradas por el administrador. */}
        <img src={imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain" />
      </div>
    );
  }
  const illustration = illustrations.find(({ pattern }) => pattern.test(name));
  return (
    <div className="product-visual" aria-hidden="true">
      {illustration ? <div className={`product-art ${illustration.style}`} /> : <span className="visual-placeholder">◇</span>}
    </div>
  );
}
