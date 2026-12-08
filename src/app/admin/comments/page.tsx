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
      <div className="overflow-hidden rounded-lg bg-white shadow">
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
