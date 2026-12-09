import Link from 'next/link';
import { logoutAction } from '@/actions/auth';
import { getSessionUser } from '@/lib/auth';
import { formatHeaderDate } from '@/lib/date';
import { getNavCategories } from '@/lib/categories';
import { getFlash } from '@/lib/flash';
import { resolvePortalAnimation } from '@/lib/portal';
import { FlashCleaner } from './FlashCleaner';
import { PortalAnimEffect } from './PortalAnimEffect';
import { UkmpkLogo } from './UkmpkLogo';

const INSTAGRAM_URL = 'https://www.instagram.com/pedulikemanusiaan.unesa/';
const INSTAGRAM_HANDLE = '@pedulikemanusiaan.unesa';

function InstagramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

export async function PublicShell({
  children,
  activeCategorySlug,
  isHome = false,
  animPreview,
}: {
  children: React.ReactNode;
  activeCategorySlug?: string;
  isHome?: boolean;
  animPreview?: string | null;
}) {
  const [user, categories, flash] = await Promise.all([
    getSessionUser(),
    getNavCategories(),
    getFlash(),
  ]);

  const portalAnimation = resolvePortalAnimation(animPreview);
  const year = new Date().getFullYear();

  return (
    <div data-portal-anim={portalAnimation} className="min-h-screen bg-white text-ink-900">
      <PortalAnimEffect mode={portalAnimation} />

      <div className="bg-nav text-neutral-300">
        <div className="site-container flex min-h-9 items-center justify-between gap-2 py-1.5 text-[11px] font-medium uppercase tracking-wide">
          <div className="flex min-w-0 items-center gap-3">
            <span className="hidden normal-case text-ukm-krem sm:inline">UKM Peduli Kemanusiaan · UNESA</span>
            <span className="shrink-0 normal-case text-ukm-krem sm:hidden">UKMPK</span>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram ${INSTAGRAM_HANDLE}`}
              className="inline-flex shrink-0 items-center gap-1.5 normal-case text-neutral-300 hover:text-ukm-langit"
            >
              <InstagramIcon className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{INSTAGRAM_HANDLE}</span>
            </a>
          </div>
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            {user ? (
              <>
                <span className="max-w-[110px] truncate normal-case text-neutral-300 sm:max-w-none">
                  {user.name}
                  <span className="hidden sm:inline"> ({user.role})</span>
                </span>
                {(user.role === 'admin' || user.role === 'editor') && (
                  <Link href="/admin/dashboard" className="shrink-0 py-1 font-bold text-ukm-langit hover:text-white">
                    Dashboard
                  </Link>
                )}
                <form action={logoutAction} className="inline shrink-0">
                  <button type="submit" className="py-1 text-neutral-400 hover:text-white">
                    Keluar
                  </button>
                </form>
              </>
            ) : (
              <Link href="/login" className="shrink-0 py-1 font-bold text-white hover:text-ukm-langit">
                Masuk Admin / Editor
              </Link>
            )}
          </div>
        </div>
      </div>

      <header className="site-header sticky top-0 z-50 border-b border-neutral-200 bg-white shadow-sm transition-shadow duration-300">
        <div className="site-container flex items-center justify-between gap-3 py-2">
          <Link href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
            <UkmpkLogo size="header" className="transition group-hover:opacity-90" fetchPriority="high" />
            <div className="min-w-0 border-l border-neutral-200 pl-2.5 sm:pl-3">
              <p className="truncate text-base font-extrabold leading-tight tracking-tight text-brand-600 sm:text-lg md:text-xl">
                Berita UKMPK
              </p>
              <p className="truncate text-xs font-bold leading-snug text-ukm-coklat sm:text-[13px] md:text-sm">
                Portal Informasi Kemanusiaan
              </p>
            </div>
          </Link>
          <p className="hidden shrink-0 text-xs text-ink-500 lg:block">{formatHeaderDate()}</p>
        </div>

        <nav className="border-t border-brand-100 bg-brand-50" aria-label="Kategori">
          <div className="site-container flex items-center gap-0.5 overflow-x-auto scrollbar-hide">
            <Link href="/" className={`nav-category ${isHome ? 'nav-category-active' : ''}`}>
              Utama
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/kategori/${category.slug}`}
                className={`nav-category ${activeCategorySlug === category.slug ? 'nav-category-active' : ''}`}
              >
                {category.name}
              </Link>
            ))}
          </div>
        </nav>
        <div className="header-rainbow" aria-hidden="true" />
      </header>

      {flash && (
        <div className="site-container py-3">
          <FlashCleaner />
          <div
            className={`border-l-4 ${
              flash.type === 'success' ? 'border-ukm-hijau' : 'border-ukm-merah'
            } bg-brand-50 px-4 py-2 text-sm text-ink-900`}
          >
            {flash.message}
          </div>
        </div>
      )}

      <main className="site-container py-6 md:py-8">{children}</main>

      <footer className="mt-10 border-t-4 border-brand-600 bg-nav text-neutral-300 sm:mt-12">
        <div className="site-container py-8 sm:py-10">
          <div className="flex flex-col gap-7 md:flex-row md:justify-between md:gap-8">
            <div className="flex max-w-sm flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
              <UkmpkLogo size="sm" className="opacity-95" />
              <div>
                <p className="text-sm font-extrabold uppercase text-white">Berita UKMPK</p>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                  Media berita UKM Peduli Kemanusiaan Universitas Negeri Surabaya.
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-white">Telusuri</p>
              <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-3 sm:gap-y-2">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link href={`/kategori/${category.slug}`} className="inline-block py-0.5 hover:text-ukm-langit">
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-white">Redaksi</p>
              <p className="mt-3 break-all text-sm">info@ukmpk-berita.test</p>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-2 py-0.5 text-sm text-neutral-300 hover:text-ukm-langit"
              >
                <InstagramIcon className="h-4 w-4 shrink-0" />
                <span>{INSTAGRAM_HANDLE}</span>
              </a>
              {!user && (
                <Link
                  href="/login"
                  className="mt-2 block py-1 text-sm font-bold text-ukm-langit hover:text-white"
                >
                  Masuk Admin / Editor
                </Link>
              )}
            </div>
          </div>
          <div className="header-rainbow mt-8 opacity-80 sm:mt-10" aria-hidden="true" />
          <p className="mt-6 text-center text-xs text-neutral-500">
            &copy; {year} UKM Peduli Kemanusiaan UNESA. Semua hak dilindungi.
          </p>
        </div>
      </footer>
    </div>
  );
}
