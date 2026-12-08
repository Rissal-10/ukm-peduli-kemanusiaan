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
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-gray-600">
            Mengelola artikel {user.role === 'editor' ? 'Anda' : 'sistem'}
          </p>
        </div>
        <Link
          href="/admin/articles/create"
          className="rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
        >
          ➕ Buat Artikel Baru
        </Link>
      </div>

      <div className="overflow-hidden rounded-lg bg-white shadow">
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
