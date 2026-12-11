// web/app/shops/page.js
// Shops that sell a given type of product (opened from the 3D store).
'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Store } from 'lucide-react';
import { shopType } from '@/lib/shopTypes';
import { useFetch } from '@/lib/useFetch';

function Shops() {
  const type = useSearchParams().get('type') || 'clothing';
  const { data, loading, error } = useFetch(`/products?shopType=${encodeURIComponent(type)}&limit=60`);
  const shops = [...new Map((data?.items || []).filter((p) => p.shop).map((p) => [p.shop.slug, p.shop])).values()];

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">{shopType(type)?.label || 'Shops'}</h1>
      {loading && <p className="mt-6">Loading shops…</p>}
      {error && <p className="mt-6">Could not load shops. Please try again.</p>}
      {!loading && !error && !shops.length && <p className="mt-6">No shops here yet.</p>}
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {shops.map((s) => (
          <li key={s.slug}>
            <Link href={`/s/${s.slug}`} className="flex items-center gap-3 rounded-xl border p-4">
              <Store className="h-6 w-6" aria-hidden="true" />
              <span className="flex-1">
                <span className="block font-semibold">{s.name}</span>
                <span className="block text-sm text-ink-600">{s.city}</span>
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default function ShopsPage() {
  return (
    <Suspense fallback={null}>
      <Shops />
    </Suspense>
  );
}
