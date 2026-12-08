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
    <nav role="navigation" aria-label="Navigasi halaman" className="flex flex-col items-center justify-between gap-4 sm:flex-row">
      <p className="text-sm text-neutral-600">
        Menampilkan <span className="font-semibold text-ink-900">{from}</span> sampai{' '}
        <span className="font-semibold text-ink-900">{to}</span> dari{' '}
        <span className="font-semibold text-ink-900">{totalItems}</span> hasil
      </p>

      <div className="inline-flex items-center -space-x-px rounded-md shadow-xs">
        {currentPage > 1 ? (
          <Link
            href={pageHref(currentPage - 1)}
            className="inline-flex items-center rounded-l-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            &laquo; Sebelumnya
          </Link>
        ) : (
          <span className="inline-flex cursor-not-allowed items-center rounded-l-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm font-medium text-neutral-400">
            &laquo; Sebelumnya
          </span>
        )}

        {pages.map((p, idx) =>
          p === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              className="inline-flex items-center border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-500"
            >
              …
            </span>
          ) : p === currentPage ? (
            <span
              key={p}
              aria-current="page"
              className="inline-flex items-center border border-brand-600 bg-brand-600 px-3.5 py-2 text-sm font-bold text-white"
            >
              {p}
            </span>
          ) : (
            <Link
              key={p}
              href={pageHref(p)}
              className="inline-flex items-center border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
            >
              {p}
            </Link>
          )
        )}

        {currentPage < totalPages ? (
          <Link
            href={pageHref(currentPage + 1)}
            className="inline-flex items-center rounded-r-md border border-neutral-300 bg-white px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            Berikutnya &raquo;
          </Link>
        ) : (
          <span className="inline-flex cursor-not-allowed items-center rounded-r-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm font-medium text-neutral-400">
            Berikutnya &raquo;
          </span>
        )}
      </div>
    </nav>
  );
}
