'use server';

import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { setFlash } from '@/lib/flash';
import { checkRateLimit } from '@/lib/rate-limit';

export type CommentFormState = {
  success?: string;
  errors?: {
    name?: string;
    email?: string;
    body?: string;
    general?: string;
  };
  values?: {
    name: string;
    email: string;
    body: string;
  };
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function storeCommentAction(
  articleId: number,
  _prevState: CommentFormState,
  formData: FormData
): Promise<CommentFormState> {
  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const values = { name, email, body };

  const allowed = await checkRateLimit('comment', 5, 60_000);
  if (!allowed) {
    return {
      errors: { general: 'Terlalu banyak komentar dikirim. Silakan coba lagi dalam 1 menit.' },
      values,
    };
  }

  const article = await prisma.article.findUnique({
    where: { id: articleId },
    select: { id: true, slug: true, status: true },
  });

  if (!article || article.status !== 'published') {
    return { errors: { general: 'Artikel tidak ditemukan.' }, values };
  }

  const errors: CommentFormState['errors'] = {};
  if (!name) {
    errors.name = 'Nama wajib diisi.';
  } else if (name.length > 100) {
    errors.name = 'Nama maksimal 100 karakter.';
  }

  if (!email) {
    errors.email = 'Email wajib diisi.';
  } else if (!EMAIL_RE.test(email)) {
    errors.email = 'Format email tidak valid.';
  } else if (email.length > 100) {
    errors.email = 'Email maksimal 100 karakter.';
  }

  if (!body) {
    errors.body = 'Komentar wajib diisi.';
  } else if (body.length < 5) {
    errors.body = 'Komentar minimal 5 karakter.';
  } else if (body.length > 1000) {
    errors.body = 'Komentar maksimal 1000 karakter.';
  }

  if (errors.name || errors.email || errors.body) {
    return { errors, values };
  }

  await prisma.comment.create({
    data: {
      articleId: article.id,
      name,
      email,
      body,
      isApproved: false,
    },
  });

  revalidatePath(`/artikel/${article.slug}`);
  revalidatePath('/admin/comments');
  revalidatePath('/admin/dashboard');

  return {
    success: 'Komentar berhasil dikirim! Komentar Anda sedang menunggu moderasi.',
    values: { name: '', email: '', body: '' },
  };
}

export async function approveCommentAction(commentId: number): Promise<void> {
  await requireAuth();
  const comment = await prisma.comment.update({
    where: { id: commentId },
    data: { isApproved: true },
    include: { article: { select: { slug: true } } },
  });

  await setFlash('success', 'Komentar berhasil disetujui.');
  revalidatePath('/admin/comments');
  revalidatePath('/admin/dashboard');
  if (comment.article?.slug) {
    revalidatePath(`/artikel/${comment.article.slug}`);
  }
}

export async function rejectCommentAction(commentId: number): Promise<void> {
  await requireAuth();
  const comment = await prisma.comment.update({
    where: { id: commentId },
    data: { isApproved: false },
    include: { article: { select: { slug: true } } },
  });

  await setFlash('success', 'Komentar berhasil ditolak.');
  revalidatePath('/admin/comments');
  revalidatePath('/admin/dashboard');
  if (comment.article?.slug) {
    revalidatePath(`/artikel/${comment.article.slug}`);
  }
}

export async function deleteCommentAction(commentId: number): Promise<void> {
  await requireAuth();
  const comment = await prisma.comment.delete({
    where: { id: commentId },
    include: { article: { select: { slug: true } } },
  });

  await setFlash('success', 'Komentar berhasil dihapus.');
  revalidatePath('/admin/comments');
  revalidatePath('/admin/dashboard');
  if (comment.article?.slug) {
    revalidatePath(`/artikel/${comment.article.slug}`);
  }
}
