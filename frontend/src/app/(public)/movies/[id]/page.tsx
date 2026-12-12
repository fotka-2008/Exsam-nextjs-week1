import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarDays, Clock, Globe, Star, Ticket } from 'lucide-react';
import { fetchCinemas, fetchMovieById } from '@/services/cinemaService';
import { formatDuration, formatFullDate, getMovieStatusLabel } from '@/lib/format';
import { getServerLocale } from '@/lib/localeServer';
import { getDictionary, localizeMovie } from '@/lib/i18n';
import { MovieDetailSchedule, MovieTrailerButton } from '@/components/movies/MovieDetailSchedule';

export const dynamic = 'force-dynamic';

export default async function MovieDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let movie = null;
  try {
    movie = await fetchMovieById(id);
  } catch {
    notFound();
  }

  const [locale, cinemas] = await Promise.all([getServerLocale(), fetchCinemas()]);
  const t = getDictionary(locale);
  const loc = localizeMovie(movie, locale);

  return (
    <>
      <section className="detail-hero">
        <div className="hero-backdrop">
          <img src={movie.backdropUrl} alt={loc.title} style={{ filter: 'brightness(0.32) blur(4px)', transform: 'scale(1.08)' }} />
          <div className="hero-vignette" />
        </div>

        <div className="container detail-grid">
          <div className="detail-poster">
            <img src={movie.posterUrl} alt={loc.title} />
          </div>

          <div>
            <div className="hero-badges">
              <span className={movie.status === 'now_showing' ? 'badge badge-red' : 'badge badge-gold'}>
                {getMovieStatusLabel(movie.status, locale)}
              </span>
              <span className="badge badge-gold">
                <Star size={12} fill="currentColor" />
                {movie.rating.toFixed(1)}
              </span>
              <span className="badge badge-glass">{movie.ageRating}</span>
              {(movie.formats ?? []).map((fmt) => (
                <span key={fmt} className="badge badge-glass">{fmt}</span>
              ))}
            </div>

            <h1 className="hero-title" style={{ marginBottom: 6 }}>{loc.title}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 15, marginBottom: 16 }}>
              {movie.originalTitle} • {movie.year}
            </p>

            <p style={{ color: '#dce1ee', fontSize: 15, lineHeight: 1.7, maxWidth: 740 }}>
              {loc.description}
            </p>

            <div className="detail-specs">
              <div>
                <div className="spec-label">{t.detail.genre}</div>
                <div className="spec-value">{loc.genres.join(', ')}</div>
              </div>
              <div>
                <div className="spec-label">{t.detail.duration}</div>
                <div className="spec-value" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={14} style={{ color: 'var(--accent-gold)' }} />
                  {formatDuration(movie.durationMinutes, locale)}
                </div>
              </div>
              <div>
                <div className="spec-label">{t.detail.countryLang}</div>
                <div className="spec-value" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Globe size={14} style={{ color: 'var(--accent-gold)' }} />
                  {movie.country} • {movie.language}
                </div>
              </div>
              <div>
                <div className="spec-label">{t.detail.premiere}</div>
                <div className="spec-value" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <CalendarDays size={14} style={{ color: 'var(--accent-primary)' }} />
                  {formatFullDate(movie.releaseDate, locale)}
                </div>
              </div>
              <div>
                <div className="spec-label">{t.detail.director}</div>
                <div className="spec-value">{movie.director}</div>
              </div>
              <div>
                <div className="spec-label">{t.detail.cast}</div>
                <div className="spec-value">{movie.cast.length > 0 ? movie.cast.join(', ') : '—'}</div>
              </div>
            </div>

            <div className="hero-actions">
              <a href="#sessions" className="btn btn-primary btn-lg">
                <Ticket size={18} />
                <span>{t.detail.chooseSession}</span>
              </a>
              <MovieTrailerButton title={loc.title} url={movie.trailerUrl} />
              <Link href="/movies" className="btn btn-ghost">
                {t.detail.fullCatalog}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MovieDetailSchedule
        movie={movie}
        sessions={movie.sessions ?? []}
        cinemas={cinemas}
      />
    </>
  );
}
