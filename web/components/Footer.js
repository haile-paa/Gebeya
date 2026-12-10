// web/components/Footer.js
import Link from 'next/link';
import { Banknote, Landmark, Smartphone, Truck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-24 bg-ink text-cream">
      <div className="wrap grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-3xl font-extrabold">Gebeya</p>
          <p className="mt-3 max-w-sm text-sm text-cream/70">
            One marketplace, many shops. Every seller gets their own link, every buyer gets to look around before signing up.
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold">Shop</p>
          <ul className="space-y-2 text-cream/70">
            <li><Link href="/browse" className="hover:text-cream">All products</Link></li>
            <li><Link href="/browse?deals=1" className="hover:text-cream">Deals</Link></li>
            <li><Link href="/browse?preorder=1" className="hover:text-cream">Pre-order</Link></li>
            <li><Link href="/orders" className="hover:text-cream">My orders</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold">Sell</p>
          <ul className="space-y-2 text-cream/70">
            <li><Link href="/register?role=seller" className="hover:text-cream">Open a shop</Link></li>
            <li><Link href="/dashboard" className="hover:text-cream">Seller dashboard</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/15">
        <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-2 py-5 text-xs text-cream/70">
          <span className="inline-flex items-center gap-1.5"><Smartphone className="h-3.5 w-3.5" aria-hidden="true" /> Telebirr</span>
          <span className="inline-flex items-center gap-1.5"><Landmark className="h-3.5 w-3.5" aria-hidden="true" /> CBE and other banks</span>
          <span className="inline-flex items-center gap-1.5"><Banknote className="h-3.5 w-3.5" aria-hidden="true" /> Cash on delivery</span>
          <span className="inline-flex items-center gap-1.5"><Truck className="h-3.5 w-3.5" aria-hidden="true" /> Delivery and pickup</span>
        </div>
      </div>
    </footer>
  );
}
