'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { logoutAction } from '@/actions/auth';
import { UkmpkLogo } from '@/components/UkmpkLogo';

export function AdminFrame({
  role,
  title,
  userLabel,
  children,
}: {
  role: 'admin' | 'editor';
  title: string;
  userLabel: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Tutup drawer otomatis saat pindah halaman
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Kunci scroll body + tutup dengan Escape saat drawer terbuka di mobile
  useEffect(() => {
    if (!drawerOpen) return;
    document.body.classList.add('overflow-hidden');
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('overflow-hidden');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const isActive = (prefix: string, exact = false) =>
    exact ? pathname === prefix : pathname === prefix || pathname.startsWith(`${prefix}/`);

  const navContent = (
    <>
      <div className="border-b border-gray-700 p-5 sm:p-6">
        <Link href="/" className="block">
          <UkmpkLogo size="sm" className="mx-auto opacity-95" />
        </Link>
        <p className="mt-3 text-center text-xs font-bold uppercase tracking-widest text-white">
          Panel Admin
        </p>
        <Link
          href="/"
          className="mt-2 block py-1 text-center text-xs text-gray-400 hover:text-white"
        >
          &larr; Lihat situs
        </Link>
      </div>
      <ul className="space-y-1.5 px-4 py-4">
        <li>
          <Link
            href="/admin/dashboard"
            className={`flex min-h-[44px] items-center rounded px-4 py-2 hover:bg-gray-700 lg:min-h-0 ${
              isActive('/admin/dashboard', true) ? 'bg-gray-700 font-semibold' : ''
            }`}
          >
            Dashboard
          </Link>
        </li>
        <li>
          <Link
            href="/admin/articles"
            className={`flex min-h-[44px] items-center rounded px-4 py-2 hover:bg-gray-700 lg:min-h-0 ${
              isActive('/admin/articles') ? 'bg-gray-700 font-semibold' : ''
            }`}
          >
            Artikel
          </Link>
        </li>
        {role === 'admin' && (
          <li>
            <Link
              href="/admin/categories"
              className={`flex min-h-[44px] items-center rounded px-4 py-2 hover:bg-gray-700 lg:min-h-0 ${
                isActive('/admin/categories') ? 'bg-gray-700 font-semibold' : ''
              }`}
            >
              Kategori
            </Link>
          </li>
        )}
        <li>
          <Link
            href="/admin/comments"
            className={`flex min-h-[44px] items-center rounded px-4 py-2 hover:bg-gray-700 lg:min-h-0 ${
              isActive('/admin/comments') ? 'bg-gray-700 font-semibold' : ''
            }`}
          >
            Komentar
          </Link>
        </li>
        <li>
          <Link
            href="/admin/account"
            className={`flex min-h-[44px] items-center rounded px-4 py-2 hover:bg-gray-700 lg:min-h-0 ${
              isActive('/admin/account') ? 'bg-gray-700 font-semibold' : ''
            }`}
          >
            Akun &amp; Password
          </Link>
        </li>
        <li className="mt-4 border-t border-gray-700 pt-4">
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex min-h-[44px] w-full items-center rounded px-4 py-2 text-left text-red-400 hover:bg-gray-700 lg:min-h-0"
            >
              Logout
            </button>
          </form>
        </li>
      </ul>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-100 font-sans antialiased">
      <div className="flex min-h-screen">
        {/* Sidebar Desktop */}
        <nav aria-label="Menu Admin" className="hidden min-h-screen w-64 shrink-0 bg-nav text-white lg:block">
          {navContent}
        </nav>

        {/* Drawer Mobile */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu Admin">
            <div
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
            <nav className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col overflow-y-auto bg-nav text-white shadow-2xl">
              <div className="flex items-center justify-end px-3 pt-3">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Tutup menu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded text-gray-300 hover:bg-gray-700 hover:text-white"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
                    <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              {navContent}
            </nav>
          </div>
        )}

        {/* Main Content */}
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 bg-white shadow">
            <div className="container mx-auto flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Buka menu admin"
                  className="-ml-1.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 lg:hidden"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
                    <path
                      d="M4 6h16M4 12h16M4 18h16"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
                <h2 className="truncate text-lg font-bold text-gray-800 sm:text-2xl">{title}</h2>
              </div>
              <div className="shrink-0 text-right text-xs text-gray-600 sm:text-sm">
                <span className="max-w-[130px] truncate sm:max-w-none">{userLabel}</span>
              </div>
            </div>
          </header>

          {children}
        </div>
      </div>
    </div>
  );
}
