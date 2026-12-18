'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { setFlash } from '@/lib/flash';
import { deleteImageUrl, uploadImageFile } from '@/lib/media';
import { R2_PUBLIC_URL } from '@/lib/r2';
import { prepareArticleContent } from '@/lib/rich-html-sanitizer';
import { generateUniqueArticleSlug } from '@/lib/slug';

function isTrustedUploadUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/api/media/')) return true;
  if (R2_PUBLIC_URL && url.startsWith(`${R2_PUBLIC_URL}/`)) return true;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' && parsed.hostname.endsWith('.public.blob.vercel-storage.com')) {
      return true;
    }
  } catch {
    // URL tidak valid
  }
  return false;
}

function extractR2UrlsFromHtml(html: string): string[] {
  if (!R2_PUBLIC_URL) return [];
  const matches = html.match(new RegExp(`https?:\\/\\/[^"'\\s<>]+`, 'g')) ?? [];
  const prefix = `${R2_PUBLIC_URL}/`;
  return Array.from(
    new Set(matches.filter((u) => u.startsWith(prefix)).map((u) => u.replace(/[),.;]+$/, '')))
  );
}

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
  const thumbnailUrlInput = String(formData.get('thumbnail_url') ?? '').trim();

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
  if (thumbnailUrlInput) {
    if (isTrustedUploadUrl(thumbnailUrlInput)) {
      thumbnailUrl = thumbnailUrlInput;
    } else {
      errors.thumbnail = 'URL thumbnail tidak valid.';
    }
  } else if (thumbnailFile instanceof File && thumbnailFile.size > 0) {
    const uploaded = await uploadImageFile(thumbnailFile, 'articles');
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
  const thumbnailUrlInput = String(formData.get('thumbnail_url') ?? '').trim();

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
  if (thumbnailUrlInput) {
    if (isTrustedUploadUrl(thumbnailUrlInput)) {
      newThumbnailUrl = thumbnailUrlInput;
    } else {
      errors.thumbnail = 'URL thumbnail tidak valid.';
    }
  } else if (thumbnailFile instanceof File && thumbnailFile.size > 0) {
    const uploaded = await uploadImageFile(thumbnailFile, 'articles');
    if ('error' in uploaded) {
      errors.thumbnail = uploaded.error;
    } else {
      newThumbnailUrl = uploaded.url;
    }
  }

  if (Object.keys(errors).length > 0 || 'error' in prepared) {
    if (newThumbnailUrl && newThumbnailUrl !== existing.thumbnail) {
      await deleteImageUrl(newThumbnailUrl);
    }
    return { errors };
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

  // Bersihkan file lama setelah update database berhasil agar gambar tidak hilang jika update gagal
  if (newThumbnailUrl && existing.thumbnail && newThumbnailUrl !== existing.thumbnail) {
    await deleteImageUrl(existing.thumbnail);
  }

  if ('content' in prepared) {
    const removedContentImages = extractR2UrlsFromHtml(existing.content).filter(
      (u) => !prepared.content.includes(u)
    );
    for (const url of removedContentImages) {
      await deleteImageUrl(url);
    }
  }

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

  await prisma.article.delete({ where: { id: articleId } });

  // Bersihkan file setelah artikel terhapus agar tidak ada gambar yang hilang jika delete gagal
  if (existing.thumbnail) {
    await deleteImageUrl(existing.thumbnail);
  }
  for (const url of extractR2UrlsFromHtml(existing.content)) {
    await deleteImageUrl(url);
  }

  await setFlash('success', 'Artikel berhasil dihapus.');
  revalidatePath('/');
  revalidatePath(`/artikel/${existing.slug}`);
  revalidatePath(`/kategori/${existing.category.slug}`);
  revalidatePath('/admin/articles');
  revalidatePath('/admin/dashboard');
}
