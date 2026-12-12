import { fetchMovies } from '@/services/cinemaService';
import { getServerLocale } from '@/lib/localeServer';
import { getDictionary } from '@/lib/i18n';
import { MovieCard } from '@/components/movies/MovieCard';

export const dynamic = 'force-dynamic';

export default async function PopularMoviesPage() {
  const [locale, movies] = await Promise.all([
    getServerLocale(),
    fetchMovies({ popular: true, sort: 'popular' })
  ]);
  const t = getDictionary(locale);

  return (
    <div className="container" style={{ paddingTop: 36, paddingBottom: 60 }}>
      <div className="section-header">
        <div>
          <span className="badge badge-gold" style={{ marginBottom: 8 }}>{t.catalog.popularBadge}</span>
          <h1 className="section-title">{t.catalog.popularTitle}</h1>
          <p className="section-subtitle">{t.catalog.popularSub}</p>
        </div>
      </div>

      {movies.length === 0 ? (
        <div className="empty-state">
          <h3>{t.catalog.emptyTitle}</h3>
        </div>
      ) : (
        <div className="movies-grid">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
