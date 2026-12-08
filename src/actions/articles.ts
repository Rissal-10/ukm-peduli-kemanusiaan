'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { setFlash } from '@/lib/flash';
import { deleteImageUrl, uploadImageFile } from '@/lib/media';
import { prepareArticleContent } from '@/lib/rich-html-sanitizer';
import { generateUniqueArticleSlug } from '@/lib/slug';

export type ArticleFormState = {
  errors?: {
    title?: string;
    category_id?: string;
    status?: string;
    thumbnail?: string;
    content?: string;
    general?: string;
  };
};

export async function createArticleAction(
  _prevState: ArticleFormState,
  formData: FormData
): Promise<ArticleFormState> {
  const user = await requireAuth();

  const title = String(formData.get('title') ?? '').trim();
  const categoryIdRaw = String(formData.get('category_id') ?? '').trim();
  const statusRaw = String(formData.get('status') ?? '').trim();
  const isFeatured = formData.get('is_featured') === '1' || formData.get('is_featured') === 'on';
  const rawContent = String(formData.get('content') ?? '');
  const thumbnailFile = formData.get('thumbnail');

  const errors: ArticleFormState['errors'] = {};
  if (!title) {
    errors.title = 'Judul wajib diisi.';
  } else if (title.length > 255) {
    errors.title = 'Judul maksimal 255 karakter.';
  }

  const categoryId = Number.parseInt(categoryIdRaw, 10);
  if (!Number.isFinite(categoryId)) {
    errors.category_id = 'Kategori wajib dipilih.';
  } else {
    const exists = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
    if (!exists) {
      errors.category_id = 'Kategori tidak valid.';
    }
  }

  if (statusRaw !== 'draft' && statusRaw !== 'published') {
    errors.status = 'Status harus draft atau published.';
  }

  const prepared = prepareArticleContent(rawContent);
  if ('error' in prepared) {
    errors.content = prepared.error;
  }

  let thumbnailUrl: string | null = null;
  if (thumbnailFile instanceof File && thumbnailFile.size > 0) {
    const uploaded = await uploadImageFile(thumbnailFile, 'articles', { allowWebp: false });
    if ('error' in uploaded) {
      errors.thumbnail = uploaded.error;
    } else {
      thumbnailUrl = uploaded.url;
    }
  }

  if (Object.keys(errors).length > 0 || 'error' in prepared) {
    if (thumbnailUrl) {
      await deleteImageUrl(thumbnailUrl);
    }
    return { errors };
  }

  const slug = await generateUniqueArticleSlug(title);

  await prisma.article.create({
    data: {
      title,
      slug,
      content: prepared.content,
      thumbnail: thumbnailUrl,
      status: statusRaw as 'draft' | 'published',
      isFeatured,
      userId: user.id,
      categoryId,
    },
  });

  await setFlash('success', 'Artikel berhasil dibuat.');
  revalidatePath('/');
  revalidatePath('/admin/articles');
  revalidatePath('/admin/dashboard');
  redirect('/admin/articles');
}

export async function updateArticleAction(
  articleId: number,
  _prevState: ArticleFormState,
  formData: FormData
): Promise<ArticleFormState> {
  const user = await requireAuth();

  const existing = await prisma.article.findUnique({
    where: { id: articleId },
    include: { category: { select: { slug: true } } },
  });

  if (!existing) {
    return { errors: { general: 'Artikel tidak ditemukan.' } };
  }

  if (user.role === 'editor' && existing.userId !== user.id) {
    return { errors: { general: 'Akses ditolak. Anda hanya dapat mengedit artikel milik Anda sendiri.' } };
  }

  const title = String(formData.get('title') ?? '').trim();
  const categoryIdRaw = String(formData.get('category_id') ?? '').trim();
  const statusRaw = String(formData.get('status') ?? '').trim();
  const isFeatured = formData.get('is_featured') === '1' || formData.get('is_featured') === 'on';
  const rawContent = String(formData.get('content') ?? '');
  const thumbnailFile = formData.get('thumbnail');

  const errors: ArticleFormState['errors'] = {};
  if (!title) {
    errors.title = 'Judul wajib diisi.';
  } else if (title.length > 255) {
    errors.title = 'Judul maksimal 255 karakter.';
  }

  const categoryId = Number.parseInt(categoryIdRaw, 10);
  if (!Number.isFinite(categoryId)) {
    errors.category_id = 'Kategori wajib dipilih.';
  } else {
    const exists = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
    if (!exists) {
      errors.category_id = 'Kategori tidak valid.';
    }
  }

  if (statusRaw !== 'draft' && statusRaw !== 'published') {
    errors.status = 'Status harus draft atau published.';
  }

  const prepared = prepareArticleContent(rawContent);
  if ('error' in prepared) {
    errors.content = prepared.error;
  }

  let newThumbnailUrl: string | undefined;
  if (thumbnailFile instanceof File && thumbnailFile.size > 0) {
    const uploaded = await uploadImageFile(thumbnailFile, 'articles', { allowWebp: false });
    if ('error' in uploaded) {
      errors.thumbnail = uploaded.error;
    } else {
      newThumbnailUrl = uploaded.url;
    }
  }

  if (Object.keys(errors).length > 0 || 'error' in prepared) {
    if (newThumbnailUrl) {
      await deleteImageUrl(newThumbnailUrl);
    }
    return { errors };
  }

  if (newThumbnailUrl && existing.thumbnail) {
    await deleteImageUrl(existing.thumbnail);
  }

  await prisma.article.update({
    where: { id: articleId },
    data: {
      title,
      content: prepared.content,
      categoryId,
      status: statusRaw as 'draft' | 'published',
      isFeatured,
      ...(newThumbnailUrl ? { thumbnail: newThumbnailUrl } : {}),
    },
  });

  await setFlash('success', 'Artikel berhasil diupdate.');
  revalidatePath('/');
  revalidatePath(`/artikel/${existing.slug}`);
  revalidatePath(`/kategori/${existing.category.slug}`);
  revalidatePath('/admin/articles');
  revalidatePath('/admin/dashboard');
  redirect('/admin/articles');
}

export async function deleteArticleAction(articleId: number): Promise<void> {
  const user = await requireAuth();

  const existing = await prisma.article.findUnique({
    where: { id: articleId },
    include: { category: { select: { slug: true } } },
  });

  if (!existing) {
    await setFlash('error', 'Artikel tidak ditemukan.');
    return;
  }

  if (user.role === 'editor' && existing.userId !== user.id) {
    await setFlash('error', 'Akses ditolak. Anda hanya dapat menghapus artikel milik Anda sendiri.');
    return;
  }

  if (existing.thumbnail) {
    await deleteImageUrl(existing.thumbnail);
  }

  await prisma.article.delete({ where: { id: articleId } });

  await setFlash('success', 'Artikel berhasil dihapus.');
  revalidatePath('/');
  revalidatePath(`/artikel/${existing.slug}`);
  revalidatePath(`/kategori/${existing.category.slug}`);
  revalidatePath('/admin/articles');
  revalidatePath('/admin/dashboard');
}
