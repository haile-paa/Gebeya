// web/app/page.js
'use client';

import Link from 'next/link';
import { ArrowRight, Banknote, Clock, Landmark, Link2, Smartphone, Store, Truck } from 'lucide-react';
import StoreHero from '@/components/StoreHero';
import ProductGrid from '@/components/ProductGrid';
import { TypeIcon } from '@/components/CategoryIcon';
import { SHOP_TYPES } from '@/lib/shopTypes';
import { useFetch } from '@/lib/useFetch';

function Section({ title, href, linkLabel, children }) {
  return (
    <section className="wrap mt-20">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="text-3xl font-extrabold md:text-4xl">{title}</h2>
        {href && (
          <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold hover:text-burnt">
            {linkLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export default function Home() {
  const deals = useFetch('/products?deals=1&limit=8');
  const newest = useFetch('/products?limit=8&page=1');

  return (
    <>
      <StoreHero />

      <section className="wrap mt-16" aria-label="Shop types">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {SHOP_TYPES.filter((t) => t.id !== 'general').map((t) => (
            <Link key={t.id} href={`/browse?shopType=${t.id}`} className="card group flex items-center gap-3 p-4 transition-colors hover:border-ink">
              <TypeIcon id={t.id} className="h-6 w-6 text-burnt" />
              <span className="text-sm font-semibold">{t.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <Section title="Deals this week" href="/browse?deals=1" linkLabel="All deals">
        <ProductGrid items={deals.data?.items} loading={deals.loading} empty="No discounts running right now." />
      </Section>

      <Section title="Just arrived" href="/browse" linkLabel="See everything">
        <ProductGrid items={newest.data?.items} loading={newest.loading} empty="Sellers are setting up. Check back soon." />
      </Section>

      <section className="mt-24 bg-ink text-cream">
        <div className="wrap grid gap-10 py-16 lg:grid-cols-2">
          <div>
            <h2 className="text-4xl font-extrabold md:text-5xl">Your shop, one link.</h2>
            <p className="mt-4 max-w-md text-cream/70">
              Open a shop in minutes and post your products with brand, colours and sizes. Share your link on Telegram, Instagram or WhatsApp and customers land straight in your shop.
            </p>
            <Link href="/register?role=seller" className="btn btn-burnt mt-8">Open your shop</Link>
          </div>
          <ol className="grid gap-4">
            {[
              [Store, 'Create your shop', 'Name, city, delivery and the accounts you want to be paid on.'],
              [Clock, 'Post products', 'Add photos, colours, sizes, discounts and pre-order dates.'],
              [Link2, 'Share your link', 'Buyers browse without signing up and register only when they order.'],
            ].map(([Icon, t, d], i) => (
              <li key={t} className="flex gap-4 rounded-lg border border-cream/15 p-5">
                <span className="font-display text-3xl font-extrabold text-burnt">{i + 1}</span>
                <div>
                  <p className="flex items-center gap-2 font-semibold"><Icon className="h-4 w-4" aria-hidden="true" /> {t}</p>
                  <p className="mt-1 text-sm text-cream/70">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [Smartphone, 'Telebirr', 'Send the money, attach the screenshot, the seller confirms.'],
          [Landmark, 'CBE and banks', 'Pay into the seller account and upload your transfer message.'],
          [Banknote, 'Cash on delivery', 'Pay when the order arrives, from sellers who offer it.'],
          [Truck, 'Delivery or pickup', 'Each shop sets its own delivery fee, free-delivery threshold and pickup point.'],
        ].map(([Icon, t, d]) => (
          <div key={t}>
            <Icon className="h-7 w-7 text-burnt" strokeWidth={1.6} aria-hidden="true" />
            <h3 className="mt-3 text-lg font-bold">{t}</h3>
            <p className="mt-1 text-sm text-ink-600">{d}</p>
          </div>
        ))}
      </section>
    </>
  );
}
