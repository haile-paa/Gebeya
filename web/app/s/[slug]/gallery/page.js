// web/app/s/[slug]/gallery/page.js
'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { useFetch } from '@/lib/useFetch';
import { etb, salePrice } from '@/lib/format';
import GalleryRoom from '@/components/GalleryRoom';

export default function GalleryPage() {
  const { slug } = useParams();
  const shop = useFetch(`/shops/${slug}`);
  const products = useFetch(`/products?shop=${slug}&limit=60`);
  const [picked, setPicked] = useState(null);

  if (shop.error) {
    return (
      <div className="wrap py-24 text-center">
        <h1 className="text-3xl font-extrabold">Gallery not found</h1>
        <Link href="/browse" className="btn btn-ink mt-6">Browse shops</Link>
      </div>
    );
  }
  if (shop.loading || products.loading) return <div className="h-[calc(100vh-4rem)] skeleton rounded-none" />;

  const a = picked?.art || {};
  return (
    <div className="relative h-[calc(100vh-4rem)] min-h-[520px]">
      <GalleryRoom shopName={shop.data.name} products={products.data?.items || []} onSelect={setPicked} />

      <Link href={`/s/${slug}`} className="absolute left-4 top-4 z-10 inline-flex items-center gap-2 rounded-md bg-cream px-3.5 py-2 text-sm font-semibold hover:bg-cream-200">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {shop.data.name}
      </Link>
      {!picked && <p className="pointer-events-none absolute bottom-4 left-4 z-10 max-w-[60%] rounded-md bg-cream/90 px-3.5 py-2 text-xs font-medium text-ink-800">Drag to look around. Scroll, use arrow keys or the buttons to walk. Click an artwork for details.</p>}

      {picked && (
        <aside className="absolute inset-x-4 bottom-4 z-20 rounded-lg bg-ink p-5 text-cream sm:inset-x-auto sm:left-4 sm:w-96" aria-live="polite">
          <button onClick={() => setPicked(null)} className="absolute right-3 top-3 text-cream/70 hover:text-cream" aria-label="Close details"><X className="h-4 w-4" /></button>
          <h2 className="pr-6 font-display text-2xl font-extrabold">{picked.title}</h2>
          <p className="mt-1 text-sm text-cream/70">{[a.artist, a.year || ''].filter(Boolean).join(', ')}</p>
          <p className="text-sm text-cream/70">{[a.medium, a.widthCm && a.heightCm ? `${a.widthCm} x ${a.heightCm} cm` : '', a.framed === false ? 'Unframed' : a.framed ? 'Framed' : ''].filter(Boolean).join(', ')}</p>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="text-xl font-extrabold text-burnt-100">{etb(salePrice(picked))}</span>
            {picked.discountPercent > 0 && <span className="text-sm text-cream/60 line-through">{etb(picked.price)}</span>}
          </p>
          <Link href={`/product/${picked.id}`} className="btn btn-burnt mt-4 w-full">View and order</Link>
        </aside>
      )}
    </div>
  );
}
