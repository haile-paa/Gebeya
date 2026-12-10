// web/app/s/[slug]/page.js
'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Banknote, Frame, Landmark, MapPin, Smartphone, Store, Truck } from 'lucide-react';
import { SITE, imgUrl } from '@/lib/api';
import { useFetch } from '@/lib/useFetch';
import { etb } from '@/lib/format';
import { shopType as typeOf } from '@/lib/shopTypes';
import Showroom from '@/components/Showroom';
import ProductGrid from '@/components/ProductGrid';
import ShareLink from '@/components/ShareLink';

export default function ShopPage() {
  const { slug } = useParams();
  const shop = useFetch(`/shops/${slug}?view=1`);
  const products = useFetch(`/products?shop=${slug}&limit=60`);
  const [cat, setCat] = useState('');

  if (shop.loading) {
    return <div className="wrap py-10"><div className="skeleton h-40" /></div>;
  }
  if (shop.error || !shop.data) {
    return (
      <div className="wrap py-24 text-center">
        <h1 className="text-3xl font-extrabold">Shop not found</h1>
        <p className="mt-2 text-ink-600">Check the link you were given.</p>
        <Link href="/browse" className="btn btn-ink mt-6">Browse all shops</Link>
      </div>
    );
  }

  const s = shop.data;
  const items = products.data?.items || [];
  const cats = [...new Set(items.map((i) => i.category))];
  const shown = cat ? items.filter((i) => i.category === cat) : items;
  const pay = s.payments || {};

  return (
    <div className="wrap py-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-center">
        <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-ink text-cream">
          {s.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imgUrl(s.logoUrl)} alt={`${s.name} logo`} className="h-full w-full object-cover" />
          ) : (
            <Store className="h-10 w-10" aria-hidden="true" />
          )}
        </div>
        <div className="flex-1">
          <h1 className="text-4xl font-extrabold md:text-6xl">{s.name}</h1>
          <p className="mt-2 text-sm font-semibold text-burnt">{typeOf(s.type).label}</p>
          {s.city && <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-600"><MapPin className="h-4 w-4" aria-hidden="true" /> {s.city}</p>}
          {s.bio && <p className="mt-3 max-w-2xl text-ink-800">{s.bio}</p>}
        </div>
      </div>

      <ul className="mt-6 flex flex-wrap gap-2 text-xs font-semibold">
        {s.delivery?.enabled && <li className="chip"><Truck className="h-3.5 w-3.5" aria-hidden="true" /> Delivery {s.delivery.fee > 0 ? etb(s.delivery.fee) : 'free'}</li>}
        {s.delivery?.pickupEnabled && <li className="chip"><Store className="h-3.5 w-3.5" aria-hidden="true" /> Pickup</li>}
        {pay.telebirr?.number && <li className="chip"><Smartphone className="h-3.5 w-3.5" aria-hidden="true" /> Telebirr</li>}
        {pay.cbe?.number && <li className="chip"><Landmark className="h-3.5 w-3.5" aria-hidden="true" /> CBE</li>}
        {pay.otherBanks?.length > 0 && <li className="chip"><Landmark className="h-3.5 w-3.5" aria-hidden="true" /> {pay.otherBanks.length} more {pay.otherBanks.length === 1 ? 'bank' : 'banks'}</li>}
        {pay.cashOnDelivery && <li className="chip"><Banknote className="h-3.5 w-3.5" aria-hidden="true" /> Cash on delivery</li>}
      </ul>

      {s.type === 'art' ? (
        <Link href={`/s/${s.slug}/gallery`} className="mt-8 flex flex-col items-start gap-4 rounded-xl bg-ink p-8 text-cream md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-3xl font-extrabold md:text-4xl">Walk through the gallery</p>
            <p className="mt-2 max-w-lg text-cream/70">Step into a 3D room where every piece hangs on the wall at its real size. Look around, walk up close, then order.</p>
          </div>
          <span className="btn btn-burnt"><Frame className="h-4 w-4" aria-hidden="true" /> Enter the gallery</span>
        </Link>
      ) : (
        <div className="mt-8"><Showroom products={shown.length ? shown : items} className="h-[400px] md:h-[460px]" /></div>
      )}

      <section className="mt-14">
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <h2 className="mr-3 text-3xl font-extrabold">Everything in this shop</h2>
          {cats.length > 1 && (
            <>
              <button onClick={() => setCat('')} className={`chip ${cat === '' ? 'chip-on' : ''}`}>All</button>
              {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={`chip ${cat === c ? 'chip-on' : ''}`}>{c}</button>)}
            </>
          )}
        </div>
        <ProductGrid items={shown} loading={products.loading} empty="This shop has not posted products yet." />
      </section>

      <section className="card mt-14 p-6">
        <h2 className="text-xl font-bold">Share this shop</h2>
        <div className="mt-3"><ShareLink url={`${SITE}/s/${s.slug}`} text={`Shop at ${s.name} on Gebeya`} /></div>
      </section>
    </div>
  );
}
