// web/lib/format.js
export function etb(n) {
  const v = Number(n) || 0;
  return `ETB ${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

export function salePrice(p) {
  const d = Number(p.discountPercent) || 0;
  return Math.round(p.price * (1 - d / 100) * 100) / 100;
}

export function dateLabel(iso) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
