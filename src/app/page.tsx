import type { Metadata } from 'next';
import Link from 'next/link';
import { NewsThumb } from '@/components/NewsThumb';
import { Pagination } from '@/components/Pagination';
import { PublicShell } from '@/components/PublicShell';
import { diffForHumansId, formatShortDateTime } from '@/lib/date';
import { prisma } from '@/lib/db';
import { limitText, stripHtml } from '@/lib/text';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Beranda',
};

const PER_PAGE = 12;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; anim?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page ?? '1', 10) || 1);

  const featuredHeadlines = await prisma.article.findMany({
    where: { status: 'published', isFeatured: true },
    include: { category: true, user: { select: { name: true, role: true } } },
    orderBy: { createdAt: 'desc' },
    take: 4,
  });

  let headlines = featuredHeadlines;
  if (headlines.length < 4) {
    const excludeIds = headlines.map((h) => h.id);
    const fallback = await prisma.article.findMany({
      where: {
        status: 'published',
        ...(excludeIds.length > 0 ? { id: { notIn: excludeIds } } : {}),
      },
      include: { category: true, user: { select: { name: true, role: true } } },
      orderBy: { createdAt: 'desc' },
      take: 4 - headlines.length,
    });
    headlines = [...headlines, ...fallback];
  }

  const [popular, totalArticles, articles] = await Promise.all([
    prisma.article.findMany({
      where: { status: 'published' },
      include: { category: true, user: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 6,
    }),
    prisma.article.count({ where: { status: 'published' } }),
    prisma.article.findMany({
      where: { status: 'published' },
      include: { category: true, user: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalArticles / PER_PAGE));
  const lead = headlines[0];
  const sideHeadlines = headlines.slice(1, 4);

  return (
    <PublicShell isHome animPreview={params.anim}>
      <div className="space-y-10 md:space-y-14">
        {lead && (
          <section className="portal-reveal">
            <h2 className="section-heading mb-5">Berita Utama</h2>
            <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
              <article className="card-hover lg:col-span-7">
                <Link
                  href={`/artikel/${lead.slug}`}
                  className="portal-hero-thumb block overflow-hidden"
                >
                  <NewsThumb
                    title={lead.title}
                    thumbnail={lead.thumbnail}
                    className="aspect-[16/10] lg:aspect-[16/9]"
                    priority
                  />
                </Link>
                <div className="mt-4 md:mt-5">
                  <Link href={`/kategori/${lead.category.slug}`} className="badge-category">
                    {lead.category.name}
                  </Link>
                  <h3 className="mt-2">
                    <Link
                      href={`/artikel/${lead.slug}`}
                      className="news-title-lg hover:text-brand-600"
                    >
                      {lead.title}
                    </Link>
                  </h3>
                  <p className="mt-3 line-clamp-2 text-sm text-ink-500">
                    {limitText(stripHtml(lead.content), 160)}
                  </p>
                  <p className="mt-2 text-xs text-ink-500">{diffForHumansId(lead.createdAt)}</p>
                </div>
              </article>

              <aside className="space-y-5 lg:col-span-5">
                {sideHeadlines.map((item) => (
                  <article
                    key={item.id}
                    className="card-hover flex gap-4 border-b border-neutral-100 pb-5 last:border-0 last:pb-0"
                  >
                    <Link
                      href={`/artikel/${item.slug}`}
                      className="w-[140px] shrink-0 overflow-hidden"
                    >
                      <NewsThumb
                        title={item.title}
                        thumbnail={item.thumbnail}
                        className="aspect-square h-[100px] w-full"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/kategori/${item.category.slug}`}
                        className="badge-category-muted"
                      >
                        {item.category.name}
                      </Link>
                      <h4 className="mt-1 line-clamp-3 text-sm font-bold leading-snug">
                        <Link href={`/artikel/${item.slug}`} className="news-title">
                          {item.title}
                        </Link>
                      </h4>
                    </div>
                  </article>
                ))}
              </aside>
            </div>
          </section>
        )}

        <div className="portal-reveal grid gap-10 lg:grid-cols-12 lg:gap-10">
          <section className="lg:col-span-8">
            <div className="mb-5 flex items-end justify-between gap-4">
              <h2 className="section-heading">Terbaru</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {articles.length > 0 ? (
                articles.map((article) => (
                  <article key={article.id} className="portal-reveal card-hover group">
                    <Link href={`/artikel/${article.slug}`} className="block overflow-hidden">
                      <NewsThumb title={article.title} thumbnail={article.thumbnail} />
                    </Link>
                    <div className="pt-3">
                      <Link
                        href={`/kategori/${article.category.slug}`}
                        className="badge-category"
                      >
                        {article.category.name}
                      </Link>
                      <h3 className="mt-1.5 line-clamp-3 text-base font-bold">
                        <Link href={`/artikel/${article.slug}`} className="news-title">
                          {article.title}
                        </Link>
                      </h3>
                      <p className="mt-1 text-xs text-ink-500">
                        {formatShortDateTime(article.createdAt)} WIB
                      </p>
                    </div>
                  </article>
                ))
              ) : (
                <p className="col-span-2 py-12 text-center text-ink-500">Belum ada artikel.</p>
              )}
            </div>
            {totalPages > 1 && (
              <div className="mt-8 border-t border-neutral-200 pt-6">
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  totalItems={totalArticles}
                  perPage={PER_PAGE}
                  basePath="/"
                />
              </div>
            )}
          </section>

          <aside className="lg:col-span-4">
            <h2 className="section-heading mb-5">Terpopuler</h2>
            <ol className="space-y-0 divide-y divide-neutral-100">
              {popular.map((item, index) => (
                <li key={item.id} className="card-hover flex gap-4 py-4 first:pt-0">
                  <span className="popular-num w-10 shrink-0 pt-1 text-right">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <Link
                      href={`/kategori/${item.category.slug}`}
                      className="badge-category-muted"
                    >
                      {item.category.name}
                    </Link>
                    <h4 className="mt-1 line-clamp-3 text-sm font-bold leading-snug">
                      <Link href={`/artikel/${item.slug}`} className="news-title">
                        {item.title}
                      </Link>
                    </h4>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </div>
    </PublicShell>
  );
}
