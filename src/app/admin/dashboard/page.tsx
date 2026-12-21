import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminShell } from '@/components/admin/AdminShell';
import { requireAuth } from '@/lib/auth';
import { formatShortDate } from '@/lib/date';
import { prisma } from '@/lib/db';
import { capitalize, limitText } from '@/lib/text';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Dashboard - Admin UKMPK',
};

export default async function AdminDashboardPage() {
  await requireAuth();

  const [
    totalArticles,
    publishedArticles,
    draftArticles,
    totalCategories,
    totalComments,
    pendingComments,
    recentArticles,
    recentComments,
  ] = await Promise.all([
    prisma.article.count(),
    prisma.article.count({ where: { status: 'published' } }),
    prisma.article.count({ where: { status: 'draft' } }),
    prisma.category.count(),
    prisma.comment.count(),
    prisma.comment.count({ where: { isApproved: false } }),
    prisma.article.findMany({
      include: { user: { select: { name: true } }, category: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.comment.findMany({
      include: { article: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  return (
    <AdminShell title="Dashboard">
      {/* Stats Grid */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:mb-8 sm:gap-6 lg:grid-cols-4">
        <div className="rounded-lg bg-white p-4 shadow sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-gray-500 sm:text-sm">Total Artikel</p>
              <p className="text-2xl font-bold text-blue-600 sm:text-3xl">{totalArticles}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/dashboard/total-artikel.png"
              alt=""
              width={40}
              height={40}
              className="h-8 w-8 shrink-0 rounded-lg object-contain sm:h-10 sm:w-10"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="rounded-lg bg-white p-4 shadow sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-gray-500 sm:text-sm">Artikel Dipublikasikan</p>
              <p className="text-2xl font-bold text-green-600 sm:text-3xl">{publishedArticles}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/dashboard/artikel-dipublikasikan.png"
              alt=""
              width={40}
              height={40}
              className="h-8 w-8 shrink-0 rounded-lg object-contain sm:h-10 sm:w-10"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="rounded-lg bg-white p-4 shadow sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-gray-500 sm:text-sm">Artikel Draft</p>
              <p className="text-2xl font-bold text-yellow-600 sm:text-3xl">{draftArticles}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/dashboard/artikel-draft.png"
              alt=""
              width={40}
              height={40}
              className="h-8 w-8 shrink-0 rounded-lg object-contain sm:h-10 sm:w-10"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="rounded-lg bg-white p-4 shadow sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-gray-500 sm:text-sm">Kategori</p>
              <p className="text-2xl font-bold text-purple-600 sm:text-3xl">{totalCategories}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/dashboard/kategori.png"
              alt=""
              width={40}
              height={40}
              className="h-8 w-8 shrink-0 rounded-lg object-contain sm:h-10 sm:w-10"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="rounded-lg bg-white p-4 shadow sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-gray-500 sm:text-sm">Total Komentar</p>
              <p className="text-2xl font-bold text-indigo-600 sm:text-3xl">{totalComments}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/dashboard/total-komentar.png"
              alt=""
              width={40}
              height={40}
              className="h-8 w-8 shrink-0 rounded-lg object-contain sm:h-10 sm:w-10"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="rounded-lg bg-white p-4 shadow sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-gray-500 sm:text-sm">Komentar Pending</p>
              <p className="text-2xl font-bold text-red-600 sm:text-3xl">{pendingComments}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/dashboard/komentar-pending.png"
              alt=""
              width={40}
              height={40}
              className="h-8 w-8 shrink-0 rounded-lg object-contain sm:h-10 sm:w-10"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Recent Content */}
      <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-2">
        {/* Recent Articles */}
        <div className="rounded-lg bg-white shadow">
          <div className="border-b px-4 py-3.5 sm:px-6 sm:py-4">
            <h3 className="flex items-center gap-2 text-base font-bold sm:text-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/dashboard/total-artikel.png"
                alt=""
                width={24}
                height={24}
                className="h-5 w-5 shrink-0 rounded object-contain sm:h-6 sm:w-6"
                aria-hidden="true"
              />
              <span>Artikel Terbaru</span>
            </h3>
          </div>
          <div className="divide-y">
            {recentArticles.length > 0 ? (
              recentArticles.map((article) => (
                <div key={article.id} className="px-4 py-3.5 hover:bg-gray-50 sm:px-6 sm:py-4">
                  <div className="mb-1 flex items-start justify-between gap-2">
                    <Link
                      href={`/admin/articles/${article.id}/edit`}
                      className="min-w-0 break-words font-medium text-blue-600 hover:text-blue-800"
                    >
                      {limitText(article.title, 30)}
                    </Link>
                    <span
                      className={`shrink-0 rounded px-2 py-1 text-xs ${
                        article.status === 'published'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {capitalize(article.status)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 sm:text-sm">
                    {article.user.name} • {formatShortDate(article.createdAt)}
                  </p>
                </div>
              ))
            ) : (
              <div className="px-4 py-4 text-center text-gray-500 sm:px-6">Tidak ada artikel</div>
            )}
          </div>
          <div className="border-t bg-gray-50 px-4 py-3 sm:px-6">
            <Link
              href="/admin/articles"
              className="text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              Lihat semua artikel →
            </Link>
          </div>
        </div>

        {/* Recent Comments */}
        <div className="rounded-lg bg-white shadow">
          <div className="border-b px-4 py-3.5 sm:px-6 sm:py-4">
            <h3 className="flex items-center gap-2 text-base font-bold sm:text-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/dashboard/total-komentar.png"
                alt=""
                width={24}
                height={24}
                className="h-5 w-5 shrink-0 rounded object-contain sm:h-6 sm:w-6"
                aria-hidden="true"
              />
              <span>Komentar Terbaru</span>
            </h3>
          </div>
          <div className="divide-y">
            {recentComments.length > 0 ? (
              recentComments.map((comment) => (
                <div key={comment.id} className="px-4 py-3.5 hover:bg-gray-50 sm:px-6 sm:py-4">
                  <div className="mb-1 flex items-start justify-between gap-2">
                    <div className="min-w-0 break-words font-medium">{comment.name}</div>
                    <span
                      className={`shrink-0 rounded px-2 py-1 text-xs ${
                        comment.isApproved
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {comment.isApproved ? 'Disetujui' : 'Pending'}
                    </span>
                  </div>
                  <p className="mb-1 break-words text-sm text-gray-700">{limitText(comment.body, 50)}</p>
                  <p className="text-xs text-gray-500">
                    Di: {limitText(comment.article.title, 30)} • {formatShortDate(comment.createdAt)}
                  </p>
                </div>
              ))
            ) : (
              <div className="px-4 py-4 text-center text-gray-500 sm:px-6">Tidak ada komentar</div>
            )}
          </div>
          <div className="border-t bg-gray-50 px-4 py-3 sm:px-6">
            <Link
              href="/admin/comments"
              className="text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              Lihat semua komentar →
            </Link>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
