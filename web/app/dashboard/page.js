// web/app/dashboard/page.js
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api, SITE } from '@/lib/api';
import { etb } from '@/lib/format';
import { useAuth } from '@/components/Providers';
import ShareLink from '@/components/ShareLink';

function Stat({ label, value, tone = '' }) {
  return (
    <div className={`card p-5 ${tone}`}>
      <p className="text-sm text-ink-600">{label}</p>
      <p className="mt-1 font-display text-3xl font-extrabold">{value}</p>
    </div>
  );
}

export default function Overview() {
  const { shop } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/seller/stats').then(setStats).catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <h1 className="text-4xl font-extrabold">{shop?.name || 'Your shop'}</h1>

      {shop && (
        <section className="card mt-6 p-5">
          <h2 className="text-lg font-bold">Your shop link</h2>
          <p className="mb-3 mt-1 text-sm text-ink-600">Share only this link. Anyone who opens it lands in your shop and can browse without signing up.</p>
          <ShareLink url={`${SITE}/s/${shop.slug}`} text={`Shop at ${shop.name}`} />
          {shop.type === 'art' && (
            <div className="mt-5 border-t border-ink/10 pt-4">
              <h3 className="text-base font-bold">Your gallery room link</h3>
              <p className="mb-3 mt-1 text-sm text-ink-600">Opens your 3D gallery directly. Great for sharing an exhibition.</p>
              <ShareLink url={`${SITE}/s/${shop.slug}/gallery`} text={`Walk through ${shop.name}`} />
            </div>
          )}
        </section>
      )}

      {error && <p className="mt-4 text-sm text-burnt" role="alert">{error}</p>}

      {stats && (
        <>
          {stats.pendingReview > 0 && (
            <Link href="/dashboard/orders" className="mt-6 flex items-center justify-between rounded-lg bg-burnt px-5 py-4 font-semibold text-cream-50 hover:bg-burnt-600">
              <span>{stats.pendingReview} {stats.pendingReview === 1 ? 'payment is' : 'payments are'} waiting for your review</span>
              <span className="text-sm underline">Review now</span>
            </Link>
          )}
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="Products" value={stats.products} />
            <Stat label="Shop visits" value={stats.visits} />
            <Stat label="New orders" value={stats.orders.placed || 0} />
            <Stat label="Delivered" value={stats.orders.delivered || 0} />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Stat label="Sales from delivered orders" value={etb(stats.revenue)} />
            {stats.commissionEnabled && <Stat label="Platform commission owed" value={etb(stats.commission)} />}
          </div>
        </>
      )}
    </div>
  );
}
