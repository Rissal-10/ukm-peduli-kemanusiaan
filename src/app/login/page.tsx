import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FlashCleaner } from '@/components/FlashCleaner';
import { LoginForm } from '@/components/LoginForm';
import { UkmpkLogo } from '@/components/UkmpkLogo';
import { getSessionUser } from '@/lib/auth';
import { getFlash } from '@/lib/flash';
import { resolvePortalAnimation } from '@/lib/portal';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Masuk Admin / Editor',
};

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) {
    redirect('/admin/dashboard');
  }

  const flash = await getFlash();
  const isLocal = process.env.NODE_ENV === 'development';

  return (
    <div
      className="min-h-screen bg-brand-50 font-sans antialiased"
      data-portal-anim={resolvePortalAnimation()}
    >
      <div className="bg-nav px-4 py-2 text-center text-[11px] font-bold uppercase tracking-wide text-white">
        <span className="text-ukm-langit">BERITA</span> UKMPK · Panel Redaksi
      </div>
      <div className="header-rainbow" aria-hidden="true" />
      <div className="flex min-h-[calc(100vh-44px)] flex-col items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md">
          {flash && (
            <div className="mb-4">
              <FlashCleaner />
              <div
                className={`border-l-4 ${
                  flash.type === 'success' ? 'border-ukm-hijau' : 'border-ukm-merah'
                } bg-white px-4 py-2.5 text-sm text-ink-900 shadow-xs`}
              >
                {flash.message}
              </div>
            </div>
          )}

          <div className="border border-neutral-200 bg-white p-6 shadow-lg sm:p-8">
            <div className="mb-8 flex flex-col items-center text-center">
              <UkmpkLogo size="lg" className="mb-4" />
              <h1 className="text-sm font-bold uppercase tracking-widest text-ink-900">
                Masuk Redaksi
              </h1>
              <p className="mt-2 max-w-xs text-sm text-ink-500">
                Admin dan editor mengelola artikel, kategori, serta komentar.
              </p>
            </div>

            <LoginForm />

            {isLocal && (
              <div className="mt-6 border-l-2 border-brand-600 bg-neutral-50 p-4 text-xs text-ink-600">
                <p className="font-bold uppercase tracking-wide text-ink-900">Lingkungan lokal</p>
                <p className="mt-2">
                  Akun demo dari seeder: <strong>admin</strong> / <strong>editor</strong> (lihat{' '}
                  <code className="text-xs">prisma/seed.ts</code>).
                </p>
              </div>
            )}
          </div>
        </div>

        <p className="mt-8 text-center text-sm text-ink-500">
          <Link href="/" className="font-bold text-brand-600 hover:text-brand-500">
            &larr; Kembali ke beranda
          </Link>
        </p>
      </div>
    </div>
  );
}
