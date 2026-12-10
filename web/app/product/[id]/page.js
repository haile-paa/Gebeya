// web/app/product/[id]/page.js
'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Box, Clock, Frame, MapPin, Minus, Plus, ShoppingBag, Store, Truck } from 'lucide-react';
import { imgUrl } from '@/lib/api';
import { etb, salePrice } from '@/lib/format';
import { useFetch } from '@/lib/useFetch';
import { useCart } from '@/components/Providers';
import CategoryIcon from '@/components/CategoryIcon';
import ProductGrid from '@/components/ProductGrid';
import Product3D from '@/components/Product3D';

export default function ProductPage() {
  const { id } = useParams();
  const router = useRouter();
  const { add } = useCart();
  const { data: p, loading, error } = useFetch(`/products/${id}`);
  const related = useFetch(p ? `/products?shop=${p.shop?.slug}&limit=4` : null, [p?.id]);
  const [shot, setShot] = useState(-1);
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');
  const [added, setAdded] = useState(false);

  if (loading) {
    return (
      <div className="wrap grid gap-10 py-10 md:grid-cols-2">
        <div className="skeleton aspect-[4/5]" />
        <div className="space-y-4"><div className="skeleton h-10 w-2/3" /><div className="skeleton h-6 w-1/3" /><div className="skeleton h-40" /></div>
      </div>
    );
  }
  if (error || !p) {
    return (
      <div className="wrap py-24 text-center">
        <h1 className="text-3xl font-extrabold">Product not found</h1>
        <p className="mt-2 text-ink-600">It may have been removed by the seller.</p>
        <Link href="/browse" className="btn btn-ink mt-6">Back to browsing</Link>
      </div>
    );
  }

  const has3d = p.view3d && p.view3d.mode !== 'none';
  const active = shot === -1 && !has3d ? 0 : shot;
  const colorHex = (p.colors.find((c) => c.name === color) || p.colors[0])?.hex;
  const sale = salePrice(p);
  const deal = p.discountPercent > 0;
  const soldOut = !p.preOrder?.enabled && p.stock <= 0;

  function line() {
    if (p.colors.length > 0 && !color) return setNote('Choose a colour first.') || null;
    if (p.sizes.length > 0 && !size) return setNote('Choose a size first.') || null;
    setNote('');
    return {
      productId: p.id, title: p.title, brand: p.brand, image: p.images?.[0] || '',
      color, size, qty, unitPrice: sale, preOrder: Boolean(p.preOrder?.enabled),
      shopId: p.shopId, shopSlug: p.shop?.slug, shopName: p.shop?.name,
    };
  }

  function addToCart() {
    const l = line();
    if (!l) return;
    add(l);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  function orderNow() {
    const l = line();
    if (!l) return;
    add(l);
    router.push(`/checkout?shop=${p.shopId}`);
  }

  return (
    <div className="wrap py-10">
      <div className="grid gap-10 md:grid-cols-2 lg:gap-16">
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-cream-200">
            {active === -1 ? (
              <Product3D mode={p.view3d.mode} preset={p.view3d.preset} color={colorHex} cutoutUrl={p.cutoutUrl} shopType={p.shopType} className="h-full" />
            ) : p.images?.[active] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imgUrl(p.images[active])} alt={p.title} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center text-ink-400"><CategoryIcon name={p.category} className="h-20 w-20" strokeWidth={1} /></div>
            )}
            {deal && <span className="hang-tag absolute left-0 top-5 bg-burnt py-1.5 pl-4 pr-4 text-sm font-bold text-cream-50">{Math.round(p.discountPercent)}% off</span>}
          </div>
          {(p.images?.length > 1 || (has3d && p.images?.length > 0)) && (
            <div className="mt-3 flex gap-3">
              {has3d && (
                <button onClick={() => setShot(-1)} aria-label="3D view" className={`grid h-20 w-16 place-items-center rounded-md border-2 bg-cream-200 ${active === -1 ? 'border-ink' : 'border-transparent'}`}>
                  <Box className="h-6 w-6" aria-hidden="true" />
                </button>
              )}
              {p.images.map((u, i) => (
                <button key={u} onClick={() => setShot(i)} aria-label={`Photo ${i + 1}`} className={`h-20 w-16 overflow-hidden rounded-md border-2 ${i === active ? 'border-ink' : 'border-transparent'}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgUrl(u)} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {p.brand && <p className="text-sm font-semibold text-ink-600">{p.brand}</p>}
          <h1 className="mt-1 text-4xl font-extrabold md:text-5xl">{p.title}</h1>
          <p className="mt-4 flex items-baseline gap-3">
            <span className={`text-3xl font-extrabold ${deal ? 'text-burnt' : ''}`}>{etb(sale)}</span>
            {deal && <span className="text-lg text-ink-400 line-through">{etb(p.price)}</span>}
          </p>

          {p.preOrder?.enabled && (
            <p className="mt-4 flex items-start gap-2 rounded-md bg-ink px-4 py-3 text-sm text-cream">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Pre-order. Ready about {p.preOrder.readyInDays} {p.preOrder.readyInDays === 1 ? 'day' : 'days'} after you order.
            </p>
          )}

          {p.colors.length > 0 && (
            <div className="mt-7">
              <p className="label">Colour{color ? `: ${color}` : ''}</p>
              <div className="flex flex-wrap gap-3">
                {p.colors.map((c) => (
                  <button key={c.name} onClick={() => setColor(c.name)} title={c.name} aria-label={c.name} aria-pressed={color === c.name}
                    className={`h-9 w-9 rounded-full border border-ink/30 ${color === c.name ? 'ring-2 ring-burnt ring-offset-2 ring-offset-cream' : ''}`}
                    style={{ background: c.hex }} />
                ))}
              </div>
            </div>
          )}

          {p.sizes.length > 0 && (
            <div className="mt-6">
              <p className="label">Size</p>
              <div className="flex flex-wrap gap-2">
                {p.sizes.map((s) => (
                  <button key={s} onClick={() => setSize(s)} aria-pressed={size === s} className={`chip min-w-12 justify-center ${size === s ? 'chip-on' : ''}`}>{s}</button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center rounded-md border border-ink/25">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(p.preOrder?.enabled ? 20 : Math.max(1, p.stock), q + 1))} className="grid h-11 w-11 place-items-center" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
            </div>
            {!p.preOrder?.enabled && p.stock > 0 && p.stock <= 5 && <p className="text-sm font-medium text-burnt">Only {p.stock} left</p>}
          </div>

          {note && <p className="mt-4 text-sm font-medium text-burnt" role="alert">{note}</p>}

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={orderNow} disabled={soldOut} className="btn btn-burnt flex-1 sm:flex-none sm:px-8">{soldOut ? 'Sold out' : p.preOrder?.enabled ? 'Pre-order now' : 'Order now'}</button>
            <button onClick={addToCart} disabled={soldOut} className="btn btn-line flex-1 sm:flex-none"><ShoppingBag className="h-4 w-4" aria-hidden="true" /> {added ? 'Added to cart' : 'Add to cart'}</button>
          </div>

          {p.shopType === 'art' && p.art && (p.art.artist || p.art.medium || p.art.widthCm) && (
            <dl className="mt-6 grid max-w-md grid-cols-[110px_1fr] gap-y-2 text-sm">
              {p.art.artist && (<><dt className="text-ink-600">Artist</dt><dd className="font-semibold">{p.art.artist}</dd></>)}
              {p.art.medium && (<><dt className="text-ink-600">Medium</dt><dd className="font-semibold">{p.art.medium}</dd></>)}
              {p.art.widthCm > 0 && p.art.heightCm > 0 && (<><dt className="text-ink-600">Size</dt><dd className="font-semibold">{p.art.widthCm} x {p.art.heightCm} cm</dd></>)}
              {p.art.year > 0 && (<><dt className="text-ink-600">Year</dt><dd className="font-semibold">{p.art.year}</dd></>)}
              <dt className="text-ink-600">Framing</dt><dd className="font-semibold">{p.art.framed ? 'Framed' : 'Unframed'}</dd>
            </dl>
          )}
          {p.shopType === 'art' && p.shop && (
            <Link href={`/s/${p.shop.slug}/gallery`} className="btn btn-line mt-6"><Frame className="h-4 w-4" aria-hidden="true" /> See it in the gallery</Link>
          )}

          {p.description && <p className="mt-8 max-w-prose whitespace-pre-line leading-relaxed text-ink-800">{p.description}</p>}

          {p.shop && (
            <div className="card mt-8 p-5">
              <Link href={`/s/${p.shop.slug}`} className="flex items-center gap-3 font-semibold hover:text-burnt">
                <span className="grid h-10 w-10 place-items-center rounded-md bg-ink text-cream"><Store className="h-5 w-5" aria-hidden="true" /></span>
                <span>{p.shop.name}</span>
              </Link>
              <ul className="mt-4 space-y-2 text-sm text-ink-600">
                {p.shop.city && <li className="flex items-center gap-2"><MapPin className="h-4 w-4" aria-hidden="true" /> {p.shop.city}</li>}
                {p.shop.delivery?.enabled && (
                  <li className="flex items-center gap-2"><Truck className="h-4 w-4" aria-hidden="true" />
                    Delivery {p.shop.delivery.fee > 0 ? `from ${etb(p.shop.delivery.fee)}` : 'free'}
                    {p.shop.delivery.freeOver > 0 && `, free over ${etb(p.shop.delivery.freeOver)}`}
                  </li>
                )}
                {p.shop.delivery?.pickupEnabled && <li className="flex items-center gap-2"><Store className="h-4 w-4" aria-hidden="true" /> Pickup available</li>}
              </ul>
            </div>
          )}
        </div>
      </div>

      {related.data?.items?.filter((x) => x.id !== p.id).length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-3xl font-extrabold">More from {p.shop?.name}</h2>
          <ProductGrid items={related.data.items.filter((x) => x.id !== p.id)} />
        </section>
      )}
    </div>
  );
}
