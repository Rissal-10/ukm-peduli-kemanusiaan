import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { NewsThumb } from '@/components/NewsThumb';
import { Pagination } from '@/components/Pagination';
import { PublicShell } from '@/components/PublicShell';
import { formatShortDate } from '@/lib/date';
import { prisma } from '@/lib/db';
import { limitText, stripHtml } from '@/lib/text';

export const dynamic = 'force-dynamic';

const PER_PAGE = 12;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
    select: { name: true },
  });
  return {
    title: category?.name ?? 'Kategori Tidak Ditemukan',
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string; anim?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1);

  const category = await prisma.category.findUnique({
    where: { slug },
  });

  if (!category) {
    notFound();
  }

  const [totalArticles, articles] = await Promise.all([
    prisma.article.count({
      where: { status: 'published', categoryId: category.id },
    }),
    prisma.article.findMany({
      where: { status: 'published', categoryId: category.id },
      include: { category: true, user: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalArticles / PER_PAGE));

  return (
    <PublicShell activeCategorySlug={category.slug} animPreview={query.anim}>
      <div className="space-y-8">
        <header className="border-b-2 border-brand-600 bg-brand-50 px-4 py-5 sm:px-5 sm:py-6 md:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Kategori</p>
          <h1 className="mt-1 break-words text-2xl font-black uppercase text-ink-900 sm:text-3xl md:text-4xl">
            {category.name}
          </h1>
          <p className="mt-2 text-sm text-ink-500">{totalArticles} artikel</p>
        </header>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.length > 0 ? (
            articles.map((article) => (
              <article key={article.id} className="portal-reveal card-hover group">
                <Link href={`/artikel/${article.slug}`} className="block overflow-hidden">
                  <NewsThumb title={article.title} thumbnail={article.thumbnail} />
                </Link>
                <div className="pt-3">
                  <span className="badge-category">{article.category.name}</span>
                  <h2 className="mt-1.5 line-clamp-3 text-base font-bold">
                    <Link href={`/artikel/${article.slug}`} className="news-title">
                      {article.title}
                    </Link>
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm text-ink-500">
                    {limitText(stripHtml(article.content), 90)}
                  </p>
                  <p className="mt-2 text-xs text-ink-500">
                    {article.user.name} · {formatShortDate(article.createdAt)}
                  </p>
                </div>
              </article>
            ))
          ) : (
            <p className="col-span-full py-16 text-center text-ink-500">
              Belum ada artikel dalam kategori ini.
            </p>
          )}
        </div>

        {totalPages > 1 && (
          <div className="border-t border-neutral-200 pt-6">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={totalArticles}
              perPage={PER_PAGE}
              basePath={`/kategori/${category.slug}`}
            />
          </div>
        )}
      </div>
    </PublicShell>
  );
}
