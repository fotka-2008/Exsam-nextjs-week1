import { fetchMovies } from '@/services/cinemaService';
import { getServerLocale } from '@/lib/localeServer';
import { getDictionary } from '@/lib/i18n';
import { MovieCard } from '@/components/movies/MovieCard';

export const dynamic = 'force-dynamic';

export default async function NewMoviesPage() {
  const [locale, newReleases, comingSoon] = await Promise.all([
    getServerLocale(),
    fetchMovies({ isNew: true, status: 'now_showing', sort: 'newest' }),
    fetchMovies({ status: 'coming_soon', sort: 'newest' })
  ]);
  const t = getDictionary(locale);

  return (
    <div className="container" style={{ paddingTop: 36, paddingBottom: 60 }}>
      <div className="section-header">
        <div>
          <span className="badge badge-red" style={{ marginBottom: 8 }}>{t.catalog.newBadge}</span>
          <h1 className="section-title">{t.catalog.newTitle}</h1>
          <p className="section-subtitle">{t.catalog.newSub}</p>
        </div>
      </div>

      <div className="movies-grid" style={{ marginBottom: 56 }}>
        {newReleases.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>

      <div className="section-header">
        <div>
          <span className="badge badge-gold" style={{ marginBottom: 8 }}>{t.catalog.upcomingBadge}</span>
          <h2 className="section-title">{t.home.comingSoonTitle}</h2>
          <p className="section-subtitle">{t.catalog.upcomingSub}</p>
        </div>
      </div>

      <div className="movies-grid">
        {comingSoon.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </div>
  );
}
