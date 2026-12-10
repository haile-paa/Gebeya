// web/components/ProductCard.js
import Link from 'next/link';
import { Box, Clock } from 'lucide-react';
import { imgUrl } from '@/lib/api';
import { etb, salePrice } from '@/lib/format';
import CategoryIcon from '@/components/CategoryIcon';

export default function ProductCard({ p }) {
  const sale = salePrice(p);
  const hasDeal = p.discountPercent > 0;
  const img = p.images?.[0] || p.cutoutUrl;
  const has3d = p.view3d && p.view3d.mode !== 'none';

  return (
    <article className="group">
      <Link href={`/product/${p.id}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-cream-200">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imgUrl(img)} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          ) : (
            <div className="grid h-full w-full place-items-center text-ink-400">
              <CategoryIcon name={p.category} className="h-12 w-12" strokeWidth={1.2} />
            </div>
          )}
          {hasDeal && (
            <span className="hang-tag absolute left-0 top-3 bg-burnt py-1 pl-3 pr-3 text-xs font-bold text-cream-50">
              {Math.round(p.discountPercent)}% off
            </span>
          )}
          {has3d && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold">
              <Box className="h-3 w-3" aria-hidden="true" /> 3D
            </span>
          )}
          {p.preOrder?.enabled && (
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-cream">
              <Clock className="h-3 w-3" aria-hidden="true" /> Pre-order
            </span>
          )}
        </div>
        <div className="mt-3">
          {p.brand && <p className="text-xs font-semibold text-ink-600">{p.brand}</p>}
          <h3 className="line-clamp-1 font-sans text-[15px] font-semibold tracking-normal">{p.title}</h3>
          <p className="mt-1 flex items-baseline gap-2 text-sm">
            <span className={`font-bold ${hasDeal ? 'text-burnt' : ''}`}>{etb(sale)}</span>
            {hasDeal && <span className="text-ink-400 line-through">{etb(p.price)}</span>}
          </p>
        </div>
      </Link>
      {p.shop && (
        <Link href={`/s/${p.shop.slug}`} className="mt-1 inline-block text-xs text-ink-600 underline-offset-2 hover:text-burnt hover:underline">
          {p.shop.name}
        </Link>
      )}
    </article>
  );
}
