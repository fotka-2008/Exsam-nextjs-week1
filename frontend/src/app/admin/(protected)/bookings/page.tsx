import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/services/serverAuth';
import { fetchAdminBookings } from '@/services/cinemaService';
import { AdminBookingsManager } from '@/components/admin/AdminBookingsManager';

export const dynamic = 'force-dynamic';

export default async function AdminBookingsPage() {
  const { user, token } = await getCurrentUser();
  const isAdmin = Boolean(user) && user?.role === 'admin';
  !isAdmin && redirect('/admin/login');

  const bookings = await fetchAdminBookings(token);
  return <AdminBookingsManager initialBookings={bookings} />;
}
