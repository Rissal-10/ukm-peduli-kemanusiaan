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
      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg bg-white p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Artikel</p>
              <p className="text-3xl font-bold text-blue-600">{totalArticles}</p>
            </div>
            <span className="text-4xl" aria-hidden="true">📰</span>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Artikel Dipublikasikan</p>
              <p className="text-3xl font-bold text-green-600">{publishedArticles}</p>
            </div>
            <span className="text-4xl" aria-hidden="true">✅</span>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Artikel Draft</p>
              <p className="text-3xl font-bold text-yellow-600">{draftArticles}</p>
            </div>
            <span className="text-4xl" aria-hidden="true">✏️</span>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Kategori</p>
              <p className="text-3xl font-bold text-purple-600">{totalCategories}</p>
            </div>
            <span className="text-4xl" aria-hidden="true">📂</span>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Komentar</p>
              <p className="text-3xl font-bold text-indigo-600">{totalComments}</p>
            </div>
            <span className="text-4xl" aria-hidden="true">💬</span>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Komentar Pending</p>
              <p className="text-3xl font-bold text-red-600">{pendingComments}</p>
            </div>
            <span className="text-4xl" aria-hidden="true">⏳</span>
          </div>
        </div>
      </div>

      {/* Recent Content */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Recent Articles */}
        <div className="rounded-lg bg-white shadow">
          <div className="border-b px-6 py-4">
            <h3 className="text-lg font-bold">📝 Artikel Terbaru</h3>
          </div>
          <div className="divide-y">
            {recentArticles.length > 0 ? (
              recentArticles.map((article) => (
                <div key={article.id} className="px-6 py-4 hover:bg-gray-50">
                  <div className="mb-1 flex items-start justify-between">
                    <Link
                      href={`/admin/articles/${article.id}/edit`}
                      className="font-medium text-blue-600 hover:text-blue-800"
                    >
                      {limitText(article.title, 30)}
                    </Link>
                    <span
                      className={`rounded px-2 py-1 text-xs ${
                        article.status === 'published'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {capitalize(article.status)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {article.user.name} • {formatShortDate(article.createdAt)}
                  </p>
                </div>
              ))
            ) : (
              <div className="px-6 py-4 text-center text-gray-500">Tidak ada artikel</div>
            )}
          </div>
          <div className="border-t bg-gray-50 px-6 py-3">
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
          <div className="border-b px-6 py-4">
            <h3 className="text-lg font-bold">💬 Komentar Terbaru</h3>
          </div>
          <div className="divide-y">
            {recentComments.length > 0 ? (
              recentComments.map((comment) => (
                <div key={comment.id} className="px-6 py-4 hover:bg-gray-50">
                  <div className="mb-1 flex items-start justify-between">
                    <div className="font-medium">{comment.name}</div>
                    <span
                      className={`rounded px-2 py-1 text-xs ${
                        comment.isApproved
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {comment.isApproved ? 'Disetujui' : 'Pending'}
                    </span>
                  </div>
                  <p className="mb-1 text-sm text-gray-700">{limitText(comment.body, 50)}</p>
                  <p className="text-xs text-gray-500">
                    Di: {limitText(comment.article.title, 30)} • {formatShortDate(comment.createdAt)}
                  </p>
                </div>
              ))
            ) : (
              <div className="px-6 py-4 text-center text-gray-500">Tidak ada komentar</div>
            )}
          </div>
          <div className="border-t bg-gray-50 px-6 py-3">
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
