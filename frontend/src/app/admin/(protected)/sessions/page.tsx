import { fetchHalls, fetchMovies, fetchSessions } from '@/services/cinemaService';
import { AdminSessionsManager } from '@/components/admin/AdminSessionsManager';

export const dynamic = 'force-dynamic';

export default async function AdminSessionsPage() {
  const [sessions, movies, halls] = await Promise.all([
    fetchSessions({}),
    fetchMovies({}),
    fetchHalls()
  ]);
  return <AdminSessionsManager initialSessions={sessions} movies={movies} halls={halls} />;
}
