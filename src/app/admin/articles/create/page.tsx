import type { Metadata } from 'next';
import { AdminShell } from '@/components/admin/AdminShell';
import { ArticleForm } from '@/components/admin/ArticleForm';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Buat Artikel Baru - Admin UKMPK',
};

export default async function AdminArticleCreatePage() {
  await requireAuth();

  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true },
  });

  return (
    <AdminShell title="Buat Artikel Baru">
      <ArticleForm categories={categories} />
    </AdminShell>
  );
}
