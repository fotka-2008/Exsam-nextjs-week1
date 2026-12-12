import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { getCurrentUser } from '@/services/serverAuth';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export const dynamic = 'force-dynamic';

export default async function AdminProtectedLayout({ children }: { children: ReactNode }) {
  const { user } = await getCurrentUser();
  const isAdmin = Boolean(user) && user?.role === 'admin';
  !isAdmin && redirect('/admin/login');

  return (
    <div className="admin-shell">
      <AdminSidebar user={user!} />
      <main className="admin-main">{children}</main>
    </div>
  );
}
