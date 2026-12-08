import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/AdminShell';
import { ArticleForm } from '@/components/admin/ArticleForm';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Edit Artikel - Admin UKMPK',
};

export default async function AdminArticleEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;
  const articleId = Number.parseInt(id, 10);

  if (!Number.isFinite(articleId)) {
    notFound();
  }

  const [article, categories] = await Promise.all([
    prisma.article.findUnique({ where: { id: articleId } }),
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    }),
  ]);

  if (!article) {
    notFound();
  }

  if (user.role === 'editor' && article.userId !== user.id) {
    redirect('/admin/articles');
  }

  return (
    <AdminShell title="Edit Artikel">
      <ArticleForm
        categories={categories}
        article={{
          id: article.id,
          title: article.title,
          categoryId: article.categoryId,
          status: article.status,
          isFeatured: article.isFeatured,
          thumbnail: article.thumbnail,
          content: article.content,
        }}
      />
    </AdminShell>
  );
}
