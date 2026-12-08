'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { setFlash } from '@/lib/flash';
import { generateUniqueCategorySlug } from '@/lib/slug';

export type CategoryFormState = {
  errors?: {
    name?: string;
  };
};

export async function createCategoryAction(
  _prevState: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  await requireAdmin();

  const name = String(formData.get('name') ?? '').trim();
  if (!name) {
    return { errors: { name: 'Nama kategori wajib diisi.' } };
  }
  if (name.length > 255) {
    return { errors: { name: 'Nama kategori maksimal 255 karakter.' } };
  }

  const duplicate = await prisma.category.findFirst({
    where: { name: { equals: name, mode: 'insensitive' } },
    select: { id: true },
  });
  if (duplicate) {
    return { errors: { name: 'Nama kategori sudah digunakan.' } };
  }

  const slug = await generateUniqueCategorySlug(name);

  await prisma.category.create({
    data: { name, slug },
  });

  await setFlash('success', 'Kategori berhasil dibuat.');
  revalidateTag('categories');
  revalidatePath('/');
  revalidatePath('/admin/categories');
  revalidatePath('/admin/dashboard');
  redirect('/admin/categories');
}

export async function updateCategoryAction(
  categoryId: number,
  _prevState: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  await requireAdmin();

  const existing = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!existing) {
    return { errors: { name: 'Kategori tidak ditemukan.' } };
  }

  const name = String(formData.get('name') ?? '').trim();
  if (!name) {
    return { errors: { name: 'Nama kategori wajib diisi.' } };
  }
  if (name.length > 255) {
    return { errors: { name: 'Nama kategori maksimal 255 karakter.' } };
  }

  const duplicate = await prisma.category.findFirst({
    where: {
      name: { equals: name, mode: 'insensitive' },
      id: { not: categoryId },
    },
    select: { id: true },
  });
  if (duplicate) {
    return { errors: { name: 'Nama kategori sudah digunakan.' } };
  }

  const slug =
    name !== existing.name ? await generateUniqueCategorySlug(name, categoryId) : existing.slug;

  await prisma.category.update({
    where: { id: categoryId },
    data: { name, slug },
  });

  await setFlash('success', 'Kategori berhasil diupdate.');
  revalidateTag('categories');
  revalidatePath('/');
  revalidatePath(`/kategori/${existing.slug}`);
  revalidatePath(`/kategori/${slug}`);
  revalidatePath('/admin/categories');
  revalidatePath('/admin/dashboard');
  redirect('/admin/categories');
}

export async function deleteCategoryAction(categoryId: number): Promise<void> {
  await requireAdmin();

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    include: { _count: { select: { articles: true } } },
  });

  if (!category) {
    await setFlash('error', 'Kategori tidak ditemukan.');
    return;
  }

  if (category._count.articles > 0) {
    await setFlash('error', 'Tidak dapat menghapus kategori yang masih memiliki artikel.');
    revalidatePath('/admin/categories');
    return;
  }

  await prisma.category.delete({ where: { id: categoryId } });

  await setFlash('success', 'Kategori berhasil dihapus.');
  revalidateTag('categories');
  revalidatePath('/');
  revalidatePath('/admin/categories');
  revalidatePath('/admin/dashboard');
}
