import Link from 'next/link';
import { UkmpkLogo } from '@/components/UkmpkLogo';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-50 px-4 text-center">
      <UkmpkLogo size="md" className="mb-6" />
      <p className="text-xs font-bold uppercase tracking-widest text-brand-600">404</p>
      <h1 className="mt-2 text-2xl font-extrabold text-ink-900 md:text-3xl">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm text-ink-500">
        Artikel atau halaman yang Anda cari mungkin telah dihapus atau belum dipublikasikan.
      </p>
      <Link href="/" className="btn-primary mt-6">
        Kembali ke Beranda
      </Link>
    </div>
  );
}
