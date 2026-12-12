import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/services/serverAuth';
import { fetchAdminUsers } from '@/services/cinemaService';
import { AdminUsersManager } from '@/components/admin/AdminUsersManager';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const { user, token } = await getCurrentUser();
  const isAdmin = Boolean(user) && user?.role === 'admin';
  !isAdmin && redirect('/admin/login');

  const users = await fetchAdminUsers(token);
  return <AdminUsersManager initialUsers={users} currentAdminId={user!.id} />;
}
