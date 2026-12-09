import type { Metadata } from 'next';
import Link from 'next/link';
import { deleteArticleAction } from '@/actions/articles';
import { AdminShell } from '@/components/admin/AdminShell';
import { DeleteConfirmButton } from '@/components/admin/DeleteConfirmButton';
import { Pagination } from '@/components/Pagination';
import { requireAuth } from '@/lib/auth';
import { formatShortDate } from '@/lib/date';
import { prisma } from '@/lib/db';
import { capitalize, limitText } from '@/lib/text';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Artikel - Admin UKMPK',
};

const PER_PAGE = 10;

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await requireAuth();
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page ?? '1', 10) || 1);

  const where = user.role === 'admin' ? {} : { userId: user.id };

  const [totalArticles, articles] = await Promise.all([
    prisma.article.count({ where }),
    prisma.article.findMany({
      where,
      include: { category: true, user: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalArticles / PER_PAGE));

  return (
    <AdminShell title="Artikel">
      <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-600 sm:text-base">
            Mengelola artikel {user.role === 'editor' ? 'Anda' : 'sistem'}
          </p>
        </div>
        <Link
          href="/admin/articles/create"
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 sm:min-h-0 sm:w-auto sm:px-6"
        >
          ➕ Buat Artikel Baru
        </Link>
      </div>

      {/* Tampilan Kartu Mobile */}
      <div className="divide-y rounded-lg bg-white shadow md:hidden">
        {articles.length > 0 ? (
          articles.map((article) => (
            <div key={article.id} className="space-y-2.5 p-4">
              <div className="flex items-start justify-between gap-2">
                <Link
                  href={`/artikel/${article.slug}`}
                  target="_blank"
                  className="min-w-0 break-words text-sm font-semibold text-blue-600 hover:text-blue-800"
                >
                  {article.title}
                </Link>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    article.status === 'published'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {capitalize(article.status)}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                {article.category.name} • {article.user.name} • {formatShortDate(article.createdAt)}
              </p>
              <div className="flex items-center gap-3 pt-1">
                <Link
                  href={`/admin/articles/${article.id}/edit`}
                  className="inline-flex min-h-[38px] items-center rounded border border-blue-200 bg-blue-50 px-3.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                >
                  Edit
                </Link>
                <DeleteConfirmButton
                  itemType="artikel"
                  itemName={article.title}
                  onConfirm={deleteArticleAction.bind(null, article.id)}
                  className="inline-flex min-h-[38px] items-center rounded border border-red-200 bg-red-50 px-3.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                />
              </div>
            </div>
          ))
        ) : (
          <div className="px-4 py-12 text-center text-sm text-gray-500">Tidak ada artikel</div>
        )}
      </div>

      {/* Tampilan Tabel Desktop */}
      <div className="hidden overflow-hidden rounded-lg bg-white shadow md:block">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Judul</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Kategori</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Penulis</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Tanggal</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {articles.length > 0 ? (
                articles.map((article) => (
                  <tr key={article.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">
                      <Link
                        href={`/artikel/${article.slug}`}
                        target="_blank"
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        {limitText(article.title, 40)}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm">{article.category.name}</td>
                    <td className="px-6 py-4 text-sm">{article.user.name}</td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          article.status === 'published'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {capitalize(article.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatShortDate(article.createdAt)}
                    </td>
                    <td className="space-x-3 px-6 py-4 text-sm">
                      <Link
                        href={`/admin/articles/${article.id}/edit`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </Link>
                      <DeleteConfirmButton
                        itemType="artikel"
                        itemName={article.title}
                        onConfirm={deleteArticleAction.bind(null, article.id)}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    Tidak ada artikel
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="mt-6">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={totalArticles}
            perPage={PER_PAGE}
            basePath="/admin/articles"
          />
        </div>
      )}
    </AdminShell>
  );
}
