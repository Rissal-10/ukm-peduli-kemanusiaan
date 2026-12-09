import type { Metadata } from 'next';
import Link from 'next/link';
import {
  approveCommentAction,
  deleteCommentAction,
  rejectCommentAction,
} from '@/actions/comments';
import { AdminShell } from '@/components/admin/AdminShell';
import { DeleteConfirmButton } from '@/components/admin/DeleteConfirmButton';
import { Pagination } from '@/components/Pagination';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { limitText } from '@/lib/text';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Moderasi Komentar - Admin UKMPK',
};

const PER_PAGE = 10;

export default async function AdminCommentsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAuth();
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page ?? '1', 10) || 1);

  const [totalComments, comments] = await Promise.all([
    prisma.comment.count(),
    prisma.comment.findMany({
      include: { article: { select: { title: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalComments / PER_PAGE));

  return (
    <AdminShell title="Moderasi Komentar">
      {/* Tampilan Kartu Mobile */}
      <div className="divide-y rounded-lg bg-white shadow md:hidden">
        {comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.id} className="space-y-2.5 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-gray-900">{comment.name}</p>
                  <p className="break-all text-xs text-gray-500">{comment.email}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    comment.isApproved
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {comment.isApproved ? 'Disetujui' : 'Pending'}
                </span>
              </div>
              <p className="break-words text-sm text-gray-700">{comment.body}</p>
              <p className="text-xs text-gray-500">
                Artikel:{' '}
                <Link
                  href={`/artikel/${comment.article.slug}`}
                  target="_blank"
                  className="text-blue-600 hover:text-blue-800"
                >
                  {limitText(comment.article.title, 40)}
                </Link>
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {comment.isApproved ? (
                  <form action={rejectCommentAction.bind(null, comment.id)} className="inline">
                    <button
                      type="submit"
                      className="inline-flex min-h-[38px] items-center rounded border border-orange-200 bg-orange-50 px-3.5 text-xs font-semibold text-orange-700 hover:bg-orange-100"
                    >
                      Tolak
                    </button>
                  </form>
                ) : (
                  <form action={approveCommentAction.bind(null, comment.id)} className="inline">
                    <button
                      type="submit"
                      className="inline-flex min-h-[38px] items-center rounded border border-green-200 bg-green-50 px-3.5 text-xs font-semibold text-green-700 hover:bg-green-100"
                    >
                      Setujui
                    </button>
                  </form>
                )}
                <DeleteConfirmButton
                  itemType="komentar"
                  itemName={limitText(comment.body, 80)}
                  onConfirm={deleteCommentAction.bind(null, comment.id)}
                  className="inline-flex min-h-[38px] items-center rounded border border-red-200 bg-red-50 px-3.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                />
              </div>
            </div>
          ))
        ) : (
          <div className="px-4 py-12 text-center text-sm text-gray-500">Tidak ada komentar</div>
        )}
      </div>

      {/* Tampilan Tabel Desktop */}
      <div className="hidden overflow-hidden rounded-lg bg-white shadow md:block">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Nama</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Email</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Komentar</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Artikel</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <tr key={comment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium">{comment.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{comment.email}</td>
                    <td className="px-6 py-4 text-sm">{limitText(comment.body, 40)}</td>
                    <td className="px-6 py-4 text-sm">
                      <Link
                        href={`/artikel/${comment.article.slug}`}
                        target="_blank"
                        className="text-blue-600 hover:text-blue-800"
                      >
                        {limitText(comment.article.title, 20)}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          comment.isApproved
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {comment.isApproved ? 'Disetujui' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        {comment.isApproved ? (
                          <form action={rejectCommentAction.bind(null, comment.id)} className="inline">
                            <button
                              type="submit"
                              className="text-xs text-orange-600 hover:text-orange-800"
                              title="Tolak"
                            >
                              Tolak
                            </button>
                          </form>
                        ) : (
                          <form action={approveCommentAction.bind(null, comment.id)} className="inline">
                            <button
                              type="submit"
                              className="text-xs text-green-600 hover:text-green-800"
                              title="Setujui"
                            >
                              Setujui
                            </button>
                          </form>
                        )}
                        <DeleteConfirmButton
                          itemType="komentar"
                          itemName={limitText(comment.body, 80)}
                          onConfirm={deleteCommentAction.bind(null, comment.id)}
                          className="text-xs text-red-600 hover:text-red-800"
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    Tidak ada komentar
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
            totalItems={totalComments}
            perPage={PER_PAGE}
            basePath="/admin/comments"
          />
        </div>
      )}
    </AdminShell>
  );
}
