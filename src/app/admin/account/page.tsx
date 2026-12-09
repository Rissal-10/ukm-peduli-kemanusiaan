import type { Metadata } from 'next';
import { AccountPasswordForms } from '@/components/admin/AccountPasswordForms';
import { AdminShell } from '@/components/admin/AdminShell';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Akun & Password - Admin UKMPK',
};

export default async function AdminAccountPage() {
  const user = await requireAuth();

  const otherUsers =
    user.role === 'admin'
      ? await prisma.user.findMany({
          where: { id: { not: user.id } },
          select: { id: true, name: true, username: true, role: true },
          orderBy: { id: 'asc' },
        })
      : [];

  return (
    <AdminShell title="Akun & Password">
      <AccountPasswordForms isAdmin={user.role === 'admin'} otherUsers={otherUsers} />
    </AdminShell>
  );
}
