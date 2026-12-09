import Link from 'next/link';

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  perPage,
  basePath,
}: {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  perPage: number;
  basePath: string;
}) {
  if (totalPages <= 1) return null;

  const from = (currentPage - 1) * perPage + 1;
  const to = Math.min(currentPage * perPage, totalItems);
  const pageHref = (page: number) => (page <= 1 ? basePath : `${basePath}?page=${page}`);

  const pages: (number | 'ellipsis')[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1) {
      pages.push(p);
    } else if (pages[pages.length - 1] !== 'ellipsis') {
      pages.push('ellipsis');
    }
  }

  return (
    <nav
      role="navigation"
      aria-label="Navigasi halaman"
      className="flex flex-col items-center justify-between gap-3 sm:flex-row sm:gap-4"
    >
      <p className="text-center text-xs text-neutral-600 sm:text-left sm:text-sm">
        Menampilkan <span className="font-semibold text-ink-900">{from}</span>–
        <span className="font-semibold text-ink-900">{to}</span> dari{' '}
        <span className="font-semibold text-ink-900">{totalItems}</span> hasil
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-0 sm:-space-x-px sm:rounded-md sm:shadow-xs">
        {currentPage > 1 ? (
          <Link
            href={pageHref(currentPage - 1)}
            aria-label="Halaman sebelumnya"
            className="inline-flex min-h-[40px] items-center rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 sm:min-h-0 sm:rounded-none sm:rounded-l-md"
          >
            &laquo;<span className="ml-1 hidden sm:inline">Sebelumnya</span>
          </Link>
        ) : (
          <span className="inline-flex min-h-[40px] cursor-not-allowed items-center rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm font-medium text-neutral-400 sm:min-h-0 sm:rounded-none sm:rounded-l-md">
            &laquo;<span className="ml-1 hidden sm:inline">Sebelumnya</span>
          </span>
        )}

        {pages.map((p, idx) =>
          p === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              className="inline-flex min-h-[40px] items-center rounded-md border border-neutral-300 bg-white px-2.5 py-2 text-sm text-neutral-500 sm:min-h-0 sm:rounded-none sm:px-3"
            >
              …
            </span>
          ) : p === currentPage ? (
            <span
              key={p}
              aria-current="page"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-brand-600 bg-brand-600 px-3 py-2 text-sm font-bold text-white sm:min-h-0 sm:min-w-0 sm:rounded-none sm:px-3.5"
            >
              {p}
            </span>
          ) : (
            <Link
              key={p}
              href={pageHref(p)}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 sm:min-h-0 sm:min-w-0 sm:rounded-none sm:px-3.5"
            >
              {p}
            </Link>
          )
        )}

        {currentPage < totalPages ? (
          <Link
            href={pageHref(currentPage + 1)}
            aria-label="Halaman berikutnya"
            className="inline-flex min-h-[40px] items-center rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50 sm:min-h-0 sm:rounded-none sm:rounded-r-md"
          >
            <span className="mr-1 hidden sm:inline">Berikutnya</span>&raquo;
          </Link>
        ) : (
          <span className="inline-flex min-h-[40px] cursor-not-allowed items-center rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm font-medium text-neutral-400 sm:min-h-0 sm:rounded-none sm:rounded-r-md">
            <span className="mr-1 hidden sm:inline">Berikutnya</span>&raquo;
          </span>
        )}
      </div>
    </nav>
  );
}
