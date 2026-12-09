'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutAction } from '@/actions/auth';
import { UkmpkLogo } from '@/components/UkmpkLogo';

export function AdminSidebar({ role }: { role: 'admin' | 'editor' }) {
  const pathname = usePathname();

  const isActive = (prefix: string, exact = false) =>
    exact ? pathname === prefix : pathname === prefix || pathname.startsWith(`${prefix}/`);

  return (
    <nav className="min-h-screen w-64 shrink-0 bg-nav text-white">
      <div className="border-b border-gray-700 p-6">
        <Link href="/" className="block">
          <UkmpkLogo size="sm" className="mx-auto opacity-95" />
        </Link>
        <p className="mt-3 text-center text-xs font-bold uppercase tracking-widest text-white">
          Panel Admin
        </p>
        <Link
          href="/"
          className="mt-2 block text-center text-xs text-gray-400 hover:text-white"
        >
          &larr; Lihat situs
        </Link>
      </div>
      <ul className="space-y-2 px-4 pt-4">
        <li>
          <Link
            href="/admin/dashboard"
            className={`block rounded px-4 py-2 hover:bg-gray-700 ${
              isActive('/admin/dashboard', true) ? 'bg-gray-700' : ''
            }`}
          >
            Dashboard
          </Link>
        </li>
        <li>
          <Link
            href="/admin/articles"
            className={`block rounded px-4 py-2 hover:bg-gray-700 ${
              isActive('/admin/articles') ? 'bg-gray-700' : ''
            }`}
          >
            Artikel
          </Link>
        </li>
        {role === 'admin' && (
          <li>
            <Link
              href="/admin/categories"
              className={`block rounded px-4 py-2 hover:bg-gray-700 ${
                isActive('/admin/categories') ? 'bg-gray-700' : ''
              }`}
            >
              Kategori
            </Link>
          </li>
        )}
        <li>
          <Link
            href="/admin/comments"
            className={`block rounded px-4 py-2 hover:bg-gray-700 ${
              isActive('/admin/comments') ? 'bg-gray-700' : ''
            }`}
          >
            Komentar
          </Link>
        </li>
        <li>
          <Link
            href="/admin/account"
            className={`block rounded px-4 py-2 hover:bg-gray-700 ${
              isActive('/admin/account') ? 'bg-gray-700' : ''
            }`}
          >
            Akun &amp; Password
          </Link>
        </li>
        <li className="mt-4 border-t border-gray-700 pt-4">
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full rounded px-4 py-2 text-left text-red-400 hover:bg-gray-700"
            >
              Logout
            </button>
          </form>
        </li>
      </ul>
    </nav>
  );
}
