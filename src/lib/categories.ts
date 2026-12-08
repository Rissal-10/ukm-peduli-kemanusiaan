import { unstable_cache } from 'next/cache';
import { prisma } from './db';

export const getNavCategories = unstable_cache(
  async () =>
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true },
    }),
  ['nav-categories'],
  { revalidate: 60, tags: ['categories'] }
);
