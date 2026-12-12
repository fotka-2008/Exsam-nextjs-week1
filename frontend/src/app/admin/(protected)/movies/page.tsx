import { fetchMovies } from '@/services/cinemaService';
import { AdminMoviesManager } from '@/components/admin/AdminMoviesManager';

export const dynamic = 'force-dynamic';

export default async function AdminMoviesPage() {
  const movies = await fetchMovies({});
  return <AdminMoviesManager initialMovies={movies} />;
}
