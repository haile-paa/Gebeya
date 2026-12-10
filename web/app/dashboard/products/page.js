// web/app/dashboard/products/page.js
'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { api, imgUrl } from '@/lib/api';
import { etb, salePrice } from '@/lib/format';

export default function SellerProducts() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api('/seller/products').then((d) => setItems(d.items)).catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  async function remove(p) {
    if (!window.confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    try {
      await api(`/seller/products/${p.id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold">Products</h1>
        <Link href="/dashboard/products/new" className="btn btn-burnt"><Plus className="h-4 w-4" aria-hidden="true" /> New product</Link>
      </div>
      {error && <p className="mt-4 text-sm text-burnt" role="alert">{error}</p>}
      <div className="mt-6 space-y-3">
        {!items && <div className="skeleton h-24" />}
        {items?.length === 0 && <p className="rounded-lg border border-dashed border-ink/25 py-14 text-center text-sm text-ink-600">No products yet. Post your first one and it appears in your shop straight away.</p>}
        {items?.map((p) => (
          <article key={p.id} className="card flex items-center gap-4 p-3">
            <div className="h-20 w-16 shrink-0 overflow-hidden rounded bg-cream-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.images[0] && <img src={imgUrl(p.images[0])} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{p.title}</p>
              <p className="text-sm text-ink-600">{[p.brand, p.category].filter(Boolean).join(', ')}</p>
              <p className="mt-1 text-sm">
                <span className="font-bold">{etb(salePrice(p))}</span>
                {p.discountPercent > 0 && <span className="ml-2 text-burnt">{Math.round(p.discountPercent)}% off</span>}
                <span className="ml-3 text-ink-600">{p.preOrder.enabled ? 'Pre-order' : `${p.stock} in stock`}</span>
              </p>
            </div>
            {p.status === 'hidden' && <span className="chip hidden sm:inline-flex"><EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> Hidden</span>}
            <Link href={`/dashboard/products/${p.id}`} className="grid h-10 w-10 place-items-center rounded-md hover:bg-cream-200" aria-label={`Edit ${p.title}`}><Pencil className="h-4 w-4" /></Link>
            <button onClick={() => remove(p)} className="grid h-10 w-10 place-items-center rounded-md hover:bg-cream-200" aria-label={`Delete ${p.title}`}><Trash2 className="h-4 w-4" /></button>
          </article>
        ))}
      </div>
    </div>
  );
}
