'use client';

import Link from 'next/link';
import { Clock, Star, Ticket } from 'lucide-react';
import { useLocale } from '@/components/providers/LocaleProvider';
import { formatDuration, formatFullDate, formatPriceTjs } from '@/lib/format';
import { localizeMovie } from '@/lib/i18n';
import type { Movie, Session } from '@/types/cinema';

interface MovieCardProps {
  movie: Movie;
  sessions?: Session[];
}

export function MovieCard({ movie, sessions = [] }: MovieCardProps) {
  const { locale, t } = useLocale();
  const loc = localizeMovie(movie, locale);
  const visibleSessions = sessions.slice(0, 4);

  return (
    <article className="movie-card">
      <Link href={`/movies/${movie.id}`} className="movie-poster-wrap">
        <img src={movie.posterUrl} alt={loc.title} className="movie-poster-img" />
        <div className="movie-poster-overlay">
          <div className="poster-top-badges">
            <span className="age-pill">{movie.ageRating}</span>
            <span className="rating-pill">
              <Star size={12} fill="currentColor" />
              {movie.rating.toFixed(1)}
            </span>
          </div>

          <div className="poster-bottom-formats">
            {movie.isNew && <span className="badge badge-gold" style={{ padding: '2px 7px', fontSize: 10 }}>{t.home.newBadge}</span>}
            {(movie.formats ?? []).slice(0, 2).map((fmt) => (
              <span key={fmt} className="format-tag">{fmt}</span>
            ))}
          </div>
        </div>
      </Link>

      <div className="movie-card-body">
        <Link href={`/movies/${movie.id}`} className="movie-card-title">
          {loc.title}
        </Link>

        <div className="movie-card-meta">
          <span>{loc.genres.slice(0, 2).join(', ')}</span>
          <span>•</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Clock size={12} />
            {formatDuration(movie.durationMinutes, locale)}
          </span>
        </div>

        {visibleSessions.length > 0 ? (
          <div className="session-pills-grid">
            {visibleSessions.map((session) => (
              <Link
                key={session.id}
                href={`/booking/${session.id}`}
                className="session-pill"
                title={`${session.cinema?.name ?? 'KinoLux'} • ${session.format} • ${formatPriceTjs(session.price, locale)}`}
              >
                <span className="session-pill-time">{session.time}</span>
                <span className="session-pill-sub">{formatPriceTjs(session.price, locale)}</span>
              </Link>
            ))}
          </div>
        ) : (
          <div style={{ marginTop: 'auto', paddingTop: 10 }}>
            {movie.status === 'coming_soon' ? (
              <Link href={`/movies/${movie.id}`} className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
                {t.home.premiereOn} {formatFullDate(movie.releaseDate, locale)}
              </Link>
            ) : (
              <Link href={`/movies/${movie.id}`} className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                <Ticket size={14} />
                <span>{t.home.chooseSession}</span>
              </Link>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
