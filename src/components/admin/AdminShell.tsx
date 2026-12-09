import { FlashCleaner } from '@/components/FlashCleaner';
import { requireAuth } from '@/lib/auth';
import { getFlash } from '@/lib/flash';
import { capitalize } from '@/lib/text';
import { AdminFrame } from './AdminSidebar';

export async function AdminShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [user, flash] = await Promise.all([requireAuth(), getFlash()]);

  return (
    <AdminFrame
      role={user.role}
      title={title}
      userLabel={`${user.name} (${capitalize(user.role)})`}
    >
      {flash && (
        <div className="container mx-auto px-4 pt-4 sm:px-6">
          <FlashCleaner />
          {flash.type === 'success' ? (
            <div className="rounded border border-green-400 bg-green-100 px-4 py-3 text-sm text-green-700">
              {flash.message}
            </div>
          ) : (
            <div className="rounded border border-red-400 bg-red-100 px-4 py-3 text-sm text-red-700">
              {flash.message}
            </div>
          )}
        </div>
      )}

      <div className="container mx-auto px-4 py-5 sm:px-6 sm:py-6">{children}</div>
    </AdminFrame>
  );
}
