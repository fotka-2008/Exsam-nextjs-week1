import { fetchMovies } from '@/services/cinemaService';
import { getServerLocale } from '@/lib/localeServer';
import { getDictionary } from '@/lib/i18n';
import { MovieCatalogClient } from '@/components/movies/MovieCatalogClient';

export const dynamic = 'force-dynamic';

export default async function MoviesCatalogPage() {
  const [locale, movies] = await Promise.all([getServerLocale(), fetchMovies({})]);
  const t = getDictionary(locale);

  return (
    <div className="container" style={{ paddingTop: 36, paddingBottom: 60 }}>
      <div className="section-header">
        <div>
          <h1 className="section-title">{t.catalog.title}</h1>
          <p className="section-subtitle">{t.catalog.subtitle}</p>
        </div>
      </div>
      <MovieCatalogClient initialMovies={movies} />
    </div>
  );
}
