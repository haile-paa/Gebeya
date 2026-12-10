// web/app/browse/page.js
'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import ProductGrid from '@/components/ProductGrid';
import { COLOR_PRESETS } from '@/lib/constants';
import { CATEGORIES, SHOP_TYPES, shopType as typeOf } from '@/lib/shopTypes';
import { useFetch } from '@/lib/useFetch';

const LIMIT = 24;

function BrowseInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const get = (k) => params.get(k) || '';

  const query = new URLSearchParams(params.toString());
  query.set('limit', String(LIMIT));
  const { data, loading, error } = useFetch(`/products?${query.toString()}`);

  function setParam(key, value) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    router.replace(`/browse?${next.toString()}`);
  }

  const page = Number(get('page')) || 1;
  const total = data?.total || 0;
  const pages = Math.max(1, Math.ceil(total / LIMIT));
  const cats = get('shopType') ? typeOf(get('shopType')).categories : CATEGORIES;
  const activeCount = ['shopType', 'category', 'color', 'brand', 'minPrice', 'maxPrice', 'preorder', 'deals'].filter(get).length;

  const filters = (
    <div className="space-y-7">
      <div>
        <p className="label">Shop type</p>
        <div className="flex flex-wrap gap-2">
          {SHOP_TYPES.filter((t) => t.id !== 'general').map((t) => (
            <button key={t.id} onClick={() => setParam('shopType', get('shopType') === t.id ? '' : t.id)} className={`chip ${get('shopType') === t.id ? 'chip-on' : ''}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="label">Category</p>
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <button key={c} onClick={() => setParam('category', get('category') === c ? '' : c)} className={`chip ${get('category') === c ? 'chip-on' : ''}`}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor="brand" className="label">Brand</label>
        <input id="brand" defaultValue={get('brand')} className="input" placeholder="Nike, Zara, Adidas" onKeyDown={(e) => e.key === 'Enter' && setParam('brand', e.currentTarget.value.trim())} onBlur={(e) => e.currentTarget.value.trim() !== get('brand') && setParam('brand', e.currentTarget.value.trim())} />
      </div>
      <div>
        <p className="label">Colour</p>
        <div className="flex flex-wrap gap-2.5">
          {COLOR_PRESETS.map((c) => (
            <button
              key={c.name}
              onClick={() => setParam('color', get('color') === c.name ? '' : c.name)}
              title={c.name}
              aria-label={c.name}
              aria-pressed={get('color') === c.name}
              className={`h-8 w-8 rounded-full border border-ink/30 ${get('color') === c.name ? 'ring-2 ring-burnt ring-offset-2 ring-offset-cream' : ''}`}
              style={{ background: c.hex }}
            />
          ))}
        </div>
      </div>
      <div>
        <p className="label">Price (ETB)</p>
        <div className="flex items-center gap-2">
          <input type="number" inputMode="numeric" min="0" defaultValue={get('minPrice')} placeholder="Min" className="input" aria-label="Minimum price" onBlur={(e) => setParam('minPrice', e.currentTarget.value)} />
          <input type="number" inputMode="numeric" min="0" defaultValue={get('maxPrice')} placeholder="Max" className="input" aria-label="Maximum price" onBlur={(e) => setParam('maxPrice', e.currentTarget.value)} />
        </div>
      </div>
      <div className="space-y-3 text-sm">
        <label className="flex items-center gap-2.5">
          <input type="checkbox" className="h-4 w-4 accent-[#C2500F]" checked={get('deals') === '1'} onChange={(e) => setParam('deals', e.target.checked ? '1' : '')} /> On discount
        </label>
        <label className="flex items-center gap-2.5">
          <input type="checkbox" className="h-4 w-4 accent-[#C2500F]" checked={get('preorder') === '1'} onChange={(e) => setParam('preorder', e.target.checked ? '1' : '')} /> Pre-order available
        </label>
      </div>
      {activeCount > 0 && (
        <button onClick={() => router.replace('/browse')} className="btn btn-line btn-sm w-full">Clear filters</button>
      )}
    </div>
  );

  return (
    <div className="wrap py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold md:text-5xl">{get('q') ? `Results for "${get('q')}"` : get('category') || (get('shopType') ? typeOf(get('shopType')).label : 'All products')}</h1>
          <p className="mt-2 text-sm text-ink-600">{loading ? 'Loading' : `${total} ${total === 1 ? 'product' : 'products'}`}</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setOpen(true)} className="btn btn-line btn-sm lg:hidden">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filters{activeCount ? ` (${activeCount})` : ''}
          </button>
          <label className="sr-only" htmlFor="sort">Sort</label>
          <select id="sort" value={get('sort')} onChange={(e) => setParam('sort', e.target.value)} className="input w-auto">
            <option value="">Newest</option>
            <option value="price_asc">Price, low to high</option>
            <option value="price_desc">Price, high to low</option>
            <option value="discount">Biggest discount</option>
          </select>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">{filters}</aside>
        <div>
          {error && <p className="mb-4 rounded-md bg-burnt-100 p-3 text-sm text-burnt-600" role="alert">{error}</p>}
          <ProductGrid items={data?.items} loading={loading} empty="Nothing matches these filters. Try removing one." />
          {pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button className="btn btn-line btn-sm" disabled={page <= 1} onClick={() => setParam('page', String(page - 1))}>Previous</button>
              <span className="text-sm">Page {page} of {pages}</span>
              <button className="btn btn-line btn-sm" disabled={page >= pages} onClick={() => setParam('page', String(page + 1))}>Next</button>
            </div>
          )}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink/50 lg:hidden" onClick={() => setOpen(false)}>
          <div className="h-full w-[88%] max-w-sm overflow-y-auto bg-cream p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-extrabold">Filters</h2>
              <button onClick={() => setOpen(false)} aria-label="Close filters"><X className="h-5 w-5" /></button>
            </div>
            {filters}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Browse() {
  return (
    <Suspense fallback={<div className="wrap py-10"><div className="skeleton h-12 w-64" /></div>}>
      <BrowseInner />
    </Suspense>
  );
}
