// web/components/StoreHero.js
'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, EllipsisVertical, Menu, ShoppingBag, Store, X } from 'lucide-react';
import StoreRoom from '@/components/StoreRoom';
import { MORE_LINKS, WALLS } from '@/lib/storeWalls';
import { useFetch } from '@/lib/useFetch';
import { useAuth, useCart } from '@/components/Providers';
import { etb, salePrice } from '@/lib/format';

function season() {
  const d = new Date();
  const m = d.getMonth();
  const name = m === 11 || m < 2 ? 'Winter' : m < 5 ? 'Spring' : m < 8 ? 'Summer' : 'Autumn';
  return `${name} ${d.getFullYear()}`;
}

export default function StoreHero() {
  const { user, signOut } = useAuth();
  const { count } = useCart();
  const [focus, setFocus] = useState('store');
  const [hover, setHover] = useState(null);
  const [menu, setMenu] = useState(false);
  const [more, setMore] = useState(false);

  const clothing = useFetch('/products?shopType=clothing&limit=9');
  const shoes = useFetch('/products?shopType=shoes&limit=9');
  const bags = useFetch('/products?shopType=bags&limit=9');
  const art = useFetch('/products?shopType=art&limit=6');
  const data = useMemo(
    () => ({ clothing: clothing.data?.items || [], shoes: shoes.data?.items || [], bags: bags.data?.items || [], art: art.data?.items || [] }),
    [clothing.data, shoes.data, bags.data, art.data]
  );

  const inStore = focus === 'store';

  return (
    <section className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-cream-200" aria-label="Gebeya store">
      <StoreRoom data={data} focus={focus} onFocus={setFocus} onHover={setHover} />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between px-4 pt-4 sm:px-6">
        <button onClick={() => setMenu((v) => !v)} className="pointer-events-auto grid h-9 w-9 place-items-center rounded-full bg-cream-50/90 text-ink shadow-[0_1px_6px_rgba(22,18,14,0.15)]" aria-label="Menu" aria-expanded={menu}>
          {menu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
        <Link href="/" className="pointer-events-auto flex flex-col items-center leading-none" aria-label="Gebeya home">
          <Store className="h-4 w-4 text-ink" aria-hidden="true" />
          <span className="mt-1 font-kanit text-[15px] font-extrabold italic tracking-tight">GEBEYA</span>
          <span className="font-kanit text-[7px] font-bold italic tracking-[0.2em] text-burnt">STORE</span>
        </Link>
        <Link href="/cart" className="pointer-events-auto relative grid h-9 w-9 place-items-center rounded-full bg-cream-50/90 text-ink shadow-[0_1px_6px_rgba(22,18,14,0.15)]" aria-label={`Cart, ${count} items`}>
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          {count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-burnt px-1 text-[9px] font-bold text-cream-50">{count}</span>}
        </Link>
      </div>

      {menu && (
        <nav className="absolute left-4 top-16 z-20 w-60 rounded-lg bg-cream-50 p-2 text-sm font-semibold shadow-[0_6px_24px_rgba(22,18,14,0.18)] sm:left-6" onClick={() => setMenu(false)}>
          <Link href="/browse" className="block rounded px-3 py-2.5 hover:bg-cream-200">Browse everything</Link>
          <Link href="/browse?deals=1" className="block rounded px-3 py-2.5 hover:bg-cream-200">Deals</Link>
          <Link href="/browse?preorder=1" className="block rounded px-3 py-2.5 hover:bg-cream-200">Pre-order</Link>
          {user && <Link href="/orders" className="block rounded px-3 py-2.5 hover:bg-cream-200">My orders</Link>}
          {user?.role === 'seller' ? (
            <Link href="/dashboard" className="block rounded px-3 py-2.5 hover:bg-cream-200">My shop</Link>
          ) : (
            <Link href="/register?role=seller" className="block rounded px-3 py-2.5 text-burnt hover:bg-cream-200">Sell here</Link>
          )}
          {user ? (
            <button onClick={signOut} className="block w-full rounded px-3 py-2.5 text-left hover:bg-cream-200">Sign out</button>
          ) : (
            <Link href="/login" className="block rounded px-3 py-2.5 hover:bg-cream-200">Sign in</Link>
          )}
        </nav>
      )}

      <div className={`pointer-events-none absolute bottom-24 left-5 z-10 max-w-[24rem] transition-opacity duration-500 sm:left-10 ${inStore ? 'opacity-100' : 'opacity-0'}`}>
        <p className="text-[9px] font-semibold tracking-[0.14em] text-ink-600">{season().toUpperCase()} / STORE</p>
        <h1 className="mt-2 font-kanit text-[2.6rem] font-extrabold italic leading-[0.95] sm:text-5xl">
          Walk in.
          <br />
          Look around.
        </h1>
        <p className="mt-3 max-w-[15rem] text-[10px] leading-relaxed text-ink-600">Drag to turn, or pick a wall. Tap anything on it to open it, choose a size and order.</p>
        <button onClick={() => setFocus('clothing')} className={`mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[11px] font-semibold text-cream ${inStore ? 'pointer-events-auto' : ''}`}>
          Start with clothing <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>

      {hover && !inStore && (
        <div className="pointer-events-none absolute bottom-20 left-1/2 z-10 -translate-x-1/2 rounded-md bg-ink px-3.5 py-2 text-center text-cream" aria-live="polite">
          <p className="text-[10px] text-cream/70">{hover.brand || 'Open product'}</p>
          <p className="text-xs font-semibold">{hover.title}</p>
          <p className="text-xs text-burnt-100">{etb(salePrice(hover))}</p>
        </div>
      )}

      <div className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2">
        {more && (
          <div className="absolute bottom-12 right-0 w-48 rounded-lg bg-cream-50 p-1.5 text-xs font-semibold shadow-[0_6px_24px_rgba(22,18,14,0.18)]" onClick={() => setMore(false)}>
            {MORE_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="block rounded px-3 py-2 hover:bg-cream-200">{l.label}</Link>
            ))}
          </div>
        )}
        <div className="flex items-center gap-0.5 rounded-full bg-cream-50 p-1 shadow-[0_2px_14px_rgba(22,18,14,0.16)]" role="tablist" aria-label="Store walls">
          {[{ key: 'store', label: 'Store' }, ...WALLS].map((w) => (
            <button key={w.key} role="tab" aria-selected={focus === w.key} onClick={() => setFocus(w.key)} className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${focus === w.key ? 'bg-ink text-cream' : 'text-ink hover:bg-cream-200'}`}>
              {w.label}
            </button>
          ))}
          <button onClick={() => setMore((v) => !v)} className="grid h-7 w-7 place-items-center rounded-full text-ink hover:bg-cream-200" aria-label="More departments" aria-expanded={more}>
            <EllipsisVertical className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
