import { FlashCleaner } from '@/components/FlashCleaner';
import { requireAuth } from '@/lib/auth';
import { getFlash } from '@/lib/flash';
import { capitalize } from '@/lib/text';
import { AdminSidebar } from './AdminSidebar';

export async function AdminShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [user, flash] = await Promise.all([requireAuth(), getFlash()]);

  return (
    <div className="min-h-screen bg-slate-100 font-sans antialiased">
      <div className="flex">
        <AdminSidebar role={user.role} />

        <div className="min-w-0 flex-1">
          <div className="bg-white shadow">
            <div className="container mx-auto flex items-center justify-between px-6 py-4">
              <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
              <div className="text-sm text-gray-600">
                {user.name} ({capitalize(user.role)})
              </div>
            </div>
          </div>

          <div className="container mx-auto px-6 py-4">
            {flash && (
              <>
                <FlashCleaner />
                {flash.type === 'success' ? (
                  <div className="mb-4 rounded border border-green-400 bg-green-100 px-4 py-3 text-green-700">
                    {flash.message}
                  </div>
                ) : (
                  <div className="mb-4 rounded border border-red-400 bg-red-100 px-4 py-3 text-red-700">
                    {flash.message}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="container mx-auto px-6 pb-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
