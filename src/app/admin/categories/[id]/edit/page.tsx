import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdminShell } from '@/components/admin/AdminShell';
import { CategoryForm } from '@/components/admin/CategoryForm';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Edit Kategori - Admin UKMPK',
};

export default async function AdminCategoryEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const categoryId = Number.parseInt(id, 10);

  if (!Number.isFinite(categoryId)) {
    notFound();
  }

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true, name: true },
  });

  if (!category) {
    notFound();
  }

  return (
    <AdminShell title="Edit Kategori">
      <CategoryForm category={category} />
    </AdminShell>
  );
}
