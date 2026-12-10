// web/app/dashboard/layout.js
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { LayoutDashboard, PackageCheck, Settings, Shirt } from 'lucide-react';
import { useAuth } from '@/components/Providers';

const NAV = [
  ['/dashboard', 'Overview', LayoutDashboard],
  ['/dashboard/products', 'Products', Shirt],
  ['/dashboard/orders', 'Orders', PackageCheck],
  ['/dashboard/settings', 'Shop settings', Settings],
];

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const path = usePathname();
  const { user, ready } = useAuth();

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace('/login?next=/dashboard');
    else if (user.role !== 'seller') router.replace('/register?role=seller');
  }, [ready, user, router]);

  if (!ready || !user || user.role !== 'seller') {
    return <div className="wrap py-10"><div className="skeleton h-64" /></div>;
  }

  return (
    <div className="wrap grid gap-8 py-10 lg:grid-cols-[220px_1fr]">
      <nav aria-label="Seller dashboard" className="flex gap-1 overflow-x-auto lg:flex-col">
        {NAV.map(([href, label, Icon]) => {
          const on = href === '/dashboard' ? path === href : path.startsWith(href);
          return (
            <Link key={href} href={href} className={`flex shrink-0 items-center gap-2.5 rounded-md px-3.5 py-2.5 text-sm font-semibold ${on ? 'bg-ink text-cream' : 'hover:bg-cream-200'}`}>
              <Icon className="h-4 w-4" aria-hidden="true" /> {label}
            </Link>
          );
        })}
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
