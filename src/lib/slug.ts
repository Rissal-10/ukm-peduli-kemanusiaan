import { prisma } from './db';

export function slugify(source: string): string {
  const slug = source
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || 'item';
}

export async function generateUniqueArticleSlug(source: string, ignoreId?: number): Promise<string> {
  const base = slugify(source);
  let slug = base;
  let counter = 2;

  while (true) {
    const existing = await prisma.article.findFirst({
      where: {
        slug,
        ...(ignoreId ? { id: { not: ignoreId } } : {}),
      },
      select: { id: true },
    });
    if (!existing) return slug;
    slug = `${base}-${counter}`;
    counter++;
  }
}

export async function generateUniqueCategorySlug(source: string, ignoreId?: number): Promise<string> {
  const base = slugify(source);
  let slug = base;
  let counter = 2;

  while (true) {
    const existing = await prisma.category.findFirst({
      where: {
        slug,
        ...(ignoreId ? { id: { not: ignoreId } } : {}),
      },
      select: { id: true },
    });
    if (!existing) return slug;
    slug = `${base}-${counter}`;
    counter++;
  }
}
