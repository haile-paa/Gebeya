// web/app/cart/page.js
'use client';

import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Store, Trash2 } from 'lucide-react';
import { useCart } from '@/components/Providers';
import { imgUrl } from '@/lib/api';
import { etb } from '@/lib/format';
import CategoryIcon from '@/components/CategoryIcon';

export default function CartPage() {
  const { items, loaded, setQty, remove } = useCart();

  if (!loaded) return <div className="wrap py-10"><div className="skeleton h-40" /></div>;
  if (items.length === 0) {
    return (
      <div className="wrap py-24 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-ink-400" aria-hidden="true" />
        <h1 className="mt-4 text-3xl font-extrabold">Your cart is empty</h1>
        <p className="mt-2 text-ink-600">Find something you like and it will show up here.</p>
        <Link href="/browse" className="btn btn-ink mt-6">Start browsing</Link>
      </div>
    );
  }

  const groups = Object.values(
    items.reduce((acc, i) => {
      (acc[i.shopId] = acc[i.shopId] || { shopId: i.shopId, shopName: i.shopName, shopSlug: i.shopSlug, lines: [] }).lines.push(i);
      return acc;
    }, {})
  );

  return (
    <div className="wrap max-w-4xl py-10">
      <h1 className="text-4xl font-extrabold md:text-5xl">Cart</h1>
      <p className="mt-2 text-sm text-ink-600">Each shop is paid separately, so you check out one shop at a time.</p>

      <div className="mt-8 space-y-8">
        {groups.map((g) => {
          const subtotal = g.lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
          return (
            <section key={g.shopId} className="card p-5">
              <Link href={`/s/${g.shopSlug}`} className="flex items-center gap-2 font-bold hover:text-burnt"><Store className="h-4 w-4" aria-hidden="true" /> {g.shopName}</Link>
              <ul className="mt-4 divide-y divide-ink/10">
                {g.lines.map((l) => (
                  <li key={l.key} className="flex gap-4 py-4">
                    <div className="h-24 w-20 shrink-0 overflow-hidden rounded-md bg-cream-200">
                      {l.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={imgUrl(l.image)} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="grid h-full place-items-center text-ink-400"><CategoryIcon name="" className="h-6 w-6" /></div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <Link href={`/product/${l.productId}`} className="font-semibold hover:text-burnt">{l.title}</Link>
                        <p className="text-sm text-ink-600">{[l.brand, l.color, l.size && `Size ${l.size}`, l.preOrder && 'Pre-order'].filter(Boolean).join(', ')}</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center rounded-md border border-ink/25">
                          <button onClick={() => setQty(l.key, l.qty - 1)} className="grid h-9 w-9 place-items-center" aria-label="Decrease quantity"><Minus className="h-3.5 w-3.5" /></button>
                          <span className="w-7 text-center text-sm font-semibold">{l.qty}</span>
                          <button onClick={() => setQty(l.key, l.qty + 1)} className="grid h-9 w-9 place-items-center" aria-label="Increase quantity"><Plus className="h-3.5 w-3.5" /></button>
                        </div>
                        <p className="font-bold">{etb(l.unitPrice * l.qty)}</p>
                      </div>
                    </div>
                    <button onClick={() => remove(l.key)} className="self-start text-ink-400 hover:text-burnt" aria-label={`Remove ${l.title}`}><Trash2 className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4">
                <p className="text-sm text-ink-600">Subtotal <span className="ml-2 text-lg font-extrabold text-ink">{etb(subtotal)}</span></p>
                <Link href={`/checkout?shop=${g.shopId}`} className="btn btn-burnt">Checkout with {g.shopName}</Link>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
