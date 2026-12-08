import type { Metadata } from 'next';
import { AdminShell } from '@/components/admin/AdminShell';
import { CategoryForm } from '@/components/admin/CategoryForm';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Buat Kategori Baru - Admin UKMPK',
};

export default async function AdminCategoryCreatePage() {
  await requireAdmin();

  return (
    <AdminShell title="Buat Kategori Baru">
      <CategoryForm />
    </AdminShell>
  );
}
