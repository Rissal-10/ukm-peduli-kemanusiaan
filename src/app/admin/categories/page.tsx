import type { Metadata } from 'next';
import Link from 'next/link';
import { deleteCategoryAction } from '@/actions/categories';
import { AdminShell } from '@/components/admin/AdminShell';
import { DeleteConfirmButton } from '@/components/admin/DeleteConfirmButton';
import { Pagination } from '@/components/Pagination';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kategori - Admin UKMPK',
};

const PER_PAGE = 10;

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page ?? '1', 10) || 1);

  const [totalCategories, categories] = await Promise.all([
    prisma.category.count(),
    prisma.category.findMany({
      include: { _count: { select: { articles: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCategories / PER_PAGE));

  return (
    <AdminShell title="Kategori">
      <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-600 sm:text-base">Mengelola kategori artikel</p>
        </div>
        <Link
          href="/admin/categories/create"
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 sm:min-h-0 sm:w-auto sm:px-6"
        >
          ➕ Kategori Baru
        </Link>
      </div>

      {/* Tampilan Kartu Mobile */}
      <div className="divide-y rounded-lg bg-white shadow md:hidden">
        {categories.length > 0 ? (
          categories.map((category) => (
            <div key={category.id} className="space-y-2.5 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-gray-900">{category.name}</p>
                  <p className="break-all text-xs text-gray-500">/{category.slug}</p>
                </div>
                <span className="shrink-0 rounded bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                  {category._count.articles} artikel
                </span>
              </div>
              <div className="flex items-center gap-3 pt-1">
                <Link
                  href={`/admin/categories/${category.id}/edit`}
                  className="inline-flex min-h-[38px] items-center rounded border border-blue-200 bg-blue-50 px-3.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                >
                  Edit
                </Link>
                <DeleteConfirmButton
                  itemType="kategori"
                  itemName={category.name}
                  onConfirm={deleteCategoryAction.bind(null, category.id)}
                  className="inline-flex min-h-[38px] items-center rounded border border-red-200 bg-red-50 px-3.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                />
              </div>
            </div>
          ))
        ) : (
          <div className="px-4 py-12 text-center text-sm text-gray-500">Tidak ada kategori</div>
        )}
      </div>

      {/* Tampilan Tabel Desktop */}
      <div className="hidden overflow-hidden rounded-lg bg-white shadow md:block">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Nama</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Slug</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">
                  Jumlah Artikel
                </th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {categories.length > 0 ? (
                categories.map((category) => (
                  <tr key={category.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium">{category.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{category.slug}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="rounded bg-blue-100 px-3 py-1 text-blue-800">
                        {category._count.articles}
                      </span>
                    </td>
                    <td className="space-x-3 px-6 py-4 text-sm">
                      <Link
                        href={`/admin/categories/${category.id}/edit`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </Link>
                      <DeleteConfirmButton
                        itemType="kategori"
                        itemName={category.name}
                        onConfirm={deleteCategoryAction.bind(null, category.id)}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                    Tidak ada kategori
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
            totalItems={totalCategories}
            perPage={PER_PAGE}
            basePath="/admin/categories"
          />
        </div>
      )}
    </AdminShell>
  );
}
