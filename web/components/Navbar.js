// web/components/Navbar.js
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { LayoutDashboard, LogOut, Menu, PackageSearch, Search, ShoppingBag, Store, User, X } from 'lucide-react';
import { useAuth, useCart } from '@/components/Providers';

export default function Navbar() {
  const router = useRouter();
  const path = usePathname();
  const { user, signOut } = useAuth();
  const { count } = useCart();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  function search(e) {
    e.preventDefault();
    setOpen(false);
    router.push(q.trim() ? `/browse?q=${encodeURIComponent(q.trim())}` : '/browse');
  }

  if (path === '/') return null;

  return (
    <header className="sticky top-0 z-40 border-b border-ink/15 bg-cream/95 backdrop-blur">
      <div className="wrap flex h-16 items-center gap-4">
        <Link href="/" className="flex items-center gap-2" aria-label="Gebeya home">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-ink text-cream">
            <Store className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">Gebeya</span>
        </Link>

        <form onSubmit={search} className="relative hidden max-w-xl flex-1 md:block" role="search">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="input pl-9"
            placeholder="Search shirts, sneakers, brands"
            aria-label="Search products"
          />
        </form>

        <nav className="ml-auto hidden items-center gap-1 text-sm font-medium md:flex">
          <Link href="/browse" className="rounded-md px-3 py-2 hover:bg-cream-200">Browse</Link>
          <Link href="/browse?deals=1" className="rounded-md px-3 py-2 hover:bg-cream-200">Deals</Link>
          <Link href="/browse?preorder=1" className="rounded-md px-3 py-2 hover:bg-cream-200">Pre-order</Link>
          {user?.role === 'seller' ? (
            <Link href="/dashboard" className="rounded-md px-3 py-2 hover:bg-cream-200">My shop</Link>
          ) : (
            <Link href="/register?role=seller" className="rounded-md px-3 py-2 text-burnt hover:bg-cream-200">Sell here</Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link href="/cart" className="relative grid h-10 w-10 place-items-center rounded-md hover:bg-cream-200" aria-label={`Cart, ${count} items`}>
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-burnt px-1 text-[10px] font-bold text-cream-50">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenu((v) => !v)}
                className="grid h-10 w-10 place-items-center rounded-md hover:bg-cream-200"
                aria-label="Account menu"
                aria-expanded={menu}
              >
                <User className="h-5 w-5" aria-hidden="true" />
              </button>
              {menu && (
                <div className="card absolute right-0 mt-2 w-56 p-1.5 text-sm shadow-none" onClick={() => setMenu(false)}>
                  <p className="truncate px-3 py-2 font-semibold">{user.name}</p>
                  <Link href="/orders" className="flex items-center gap-2 rounded px-3 py-2 hover:bg-cream-200">
                    <PackageSearch className="h-4 w-4" aria-hidden="true" /> My orders
                  </Link>
                  {user.role === 'seller' && (
                    <Link href="/dashboard" className="flex items-center gap-2 rounded px-3 py-2 hover:bg-cream-200">
                      <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> Seller dashboard
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      signOut();
                      router.push('/');
                    }}
                    className="flex w-full items-center gap-2 rounded px-3 py-2 text-left hover:bg-cream-200"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="btn btn-ink btn-sm hidden sm:inline-flex">Sign in</Link>
          )}

          <button onClick={() => setOpen((v) => !v)} className="grid h-10 w-10 place-items-center rounded-md hover:bg-cream-200 md:hidden" aria-label="Menu" aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-ink/15 bg-cream md:hidden">
          <div className="wrap space-y-3 py-4" onClick={(e) => e.target.closest('a') && setOpen(false)}>
            <form onSubmit={search} role="search">
              <input value={q} onChange={(e) => setQ(e.target.value)} className="input" placeholder="Search products" aria-label="Search products" />
            </form>
            <div className="grid gap-1 text-sm font-medium">
              <Link href="/browse" className="rounded-md px-3 py-2.5 hover:bg-cream-200">Browse</Link>
              <Link href="/browse?deals=1" className="rounded-md px-3 py-2.5 hover:bg-cream-200">Deals</Link>
              <Link href="/browse?preorder=1" className="rounded-md px-3 py-2.5 hover:bg-cream-200">Pre-order</Link>
              {!user && <Link href="/login" className="rounded-md px-3 py-2.5 hover:bg-cream-200">Sign in</Link>}
              {user?.role !== 'seller' && <Link href="/register?role=seller" className="rounded-md px-3 py-2.5 text-burnt hover:bg-cream-200">Sell here</Link>}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
