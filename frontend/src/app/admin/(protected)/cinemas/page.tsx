import { fetchCinemas, fetchHalls } from '@/services/cinemaService';
import { AdminCinemasManager } from '@/components/admin/AdminCinemasManager';

export const dynamic = 'force-dynamic';

export default async function AdminCinemasPage() {
  const [cinemas, halls] = await Promise.all([fetchCinemas(), fetchHalls()]);
  return <AdminCinemasManager initialCinemas={cinemas} initialHalls={halls} />;
}
