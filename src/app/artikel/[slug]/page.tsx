import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CommentForm } from '@/components/CommentForm';
import { NewsThumb } from '@/components/NewsThumb';
import { PublicShell } from '@/components/PublicShell';
import { formatArticleContentToHtml } from '@/lib/article-content-formatter';
import { diffForHumansId, formatArticleDateTime, formatShortDate } from '@/lib/date';
import { prisma } from '@/lib/db';
import { resolveThumbnailUrl } from '@/lib/media';
import { getSiteUrl } from '@/lib/portal';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await prisma.article.findFirst({
    where: { slug, status: 'published' },
    select: { title: true },
  });
  return {
    title: article?.title ?? 'Artikel Tidak Ditemukan',
  };
}

export default async function ArticleShowPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ anim?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;

  const article = await prisma.article.findFirst({
    where: { slug, status: 'published' },
    include: {
      category: true,
      user: { select: { name: true, role: true } },
      comments: {
        where: { isApproved: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!article) {
    notFound();
  }

  const relatedArticles = await prisma.article.findMany({
    where: {
      status: 'published',
      categoryId: article.categoryId,
      id: { not: article.id },
    },
    include: { category: true, user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  const formattedHtml = formatArticleContentToHtml(article.content);
  const thumbSrc = resolveThumbnailUrl(article.thumbnail);
  const shareUrl = `${getSiteUrl()}/artikel/${article.slug}`;
  const isUpdated = Math.abs(article.updatedAt.getTime() - article.createdAt.getTime()) > 1000;

  return (
    <PublicShell activeCategorySlug={article.category.slug} animPreview={query.anim}>
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <article className="min-w-0 lg:col-span-8">
          <header className="border-b border-neutral-200 pb-5 sm:pb-6">
            <Link href={`/kategori/${article.category.slug}`} className="badge-category">
              {article.category.name}
            </Link>
            <h1 className="mt-2.5 break-words text-2xl font-black leading-tight text-ink-900 sm:mt-3 sm:text-3xl md:text-4xl">
              {article.title}
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-ink-500 sm:mt-4 sm:text-sm">
              <span className="font-semibold text-ink-900">{article.user.name}</span>
              {' · '}
              {formatArticleDateTime(article.createdAt)} WIB
              {isUpdated && <> · Diperbarui {diffForHumansId(article.updatedAt)}</>}
            </p>
          </header>

          {thumbSrc && (
            <figure className="my-6 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={thumbSrc}
                alt={article.title}
                className="aspect-video w-full object-cover"
                fetchPriority="high"
              />
            </figure>
          )}

          <div
            className="article-content"
            dangerouslySetInnerHTML={{ __html: formattedHtml }}
          />

          <div className="mt-8 flex flex-wrap items-center gap-3 border-y border-neutral-200 py-5">
            <span className="text-xs font-bold uppercase tracking-wide text-ink-500">Bagikan</span>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(shareUrl)}`}
              className="btn-outline px-3 py-1.5"
              target="_blank"
              rel="noopener noreferrer"
            >
              X
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
              className="btn-outline px-3 py-1.5"
              target="_blank"
              rel="noopener noreferrer"
            >
              Facebook
            </a>
          </div>

          <section className="mt-10">
            <h2 className="section-heading mb-6">Komentar ({article.comments.length})</h2>

            <CommentForm articleId={article.id} />

            <div className="mt-8 space-y-4">
              {article.comments.length > 0 ? (
                article.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="border-l-2 border-brand-600 bg-white py-2 pl-4"
                  >
                    <p className="break-words font-bold text-ink-900">{comment.name}</p>
                    <p className="text-xs text-ink-500">{diffForHumansId(comment.createdAt)}</p>
                    <p className="mt-2 break-words whitespace-pre-line text-sm text-ink-600">
                      {comment.body}
                    </p>
                  </div>
                ))
              ) : (
                <p className="py-6 text-center text-sm text-ink-500">Belum ada komentar.</p>
              )}
            </div>
          </section>
        </article>

        <aside className="space-y-8 lg:col-span-4">
          <div className="border border-neutral-200 p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-500">Penulis</p>
            <p className="mt-2 text-lg font-bold text-ink-900">{article.user.name}</p>
            <p className="text-sm capitalize text-ink-500">{article.user.role}</p>
          </div>

          {relatedArticles.length > 0 && (
            <div>
              <h3 className="section-heading mb-4">Artikel Terkait</h3>
              <ul className="space-y-4">
                {relatedArticles.map((related) => (
                  <li
                    key={related.id}
                    className="card-hover flex gap-3 border-b border-neutral-100 pb-4 last:border-0"
                  >
                    <Link href={`/artikel/${related.slug}`} className="w-24 shrink-0">
                      <NewsThumb
                        title={related.title}
                        thumbnail={related.thumbnail}
                        className="aspect-square h-16 w-full"
                      />
                    </Link>
                    <div className="min-w-0">
                      <Link
                        href={`/artikel/${related.slug}`}
                        className="news-title line-clamp-3 text-sm font-bold"
                      >
                        {related.title}
                      </Link>
                      <p className="mt-1 text-xs text-ink-500">
                        {formatShortDate(related.createdAt)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </PublicShell>
  );
}
