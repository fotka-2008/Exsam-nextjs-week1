'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, Clock, MapPin, Star, Ticket } from 'lucide-react';
import { useSessionsQuery } from '@/hooks/useCinemaQueries';
import { useLocale } from '@/components/providers/LocaleProvider';
import { formatDuration, formatPriceTjs, formatShortDateLabel, getOffsetDateIso } from '@/lib/format';
import { localizeMovie } from '@/lib/i18n';
import type { Cinema, Movie, Session } from '@/types/cinema';

interface ScheduleExplorerProps {
  initialSessions: Session[];
  initialDate: string;
  initialCinemaId?: string;
  cinemas: Cinema[];
  movies: Movie[];
}

export function ScheduleExplorer({
  initialSessions,
  initialDate,
  initialCinemaId = '',
  cinemas,
  movies
}: ScheduleExplorerProps) {
  const { locale, t } = useLocale();
  const dates = useMemo(() => [0, 1, 2, 3, 4].map((d) => getOffsetDateIso(d)), []);
  const [date, setDate] = useState(initialDate);
  const [cinemaId, setCinemaId] = useState(initialCinemaId);
  const [movieId, setMovieId] = useState('');
  const [format, setFormat] = useState('');
  const [dayPart, setDayPart] = useState('');

  const timeRange = useMemo(() => {
    switch (dayPart) {
      case 'morning':
        return { timeFrom: '09:00', timeTo: '13:59' };
      case 'afternoon':
        return { timeFrom: '14:00', timeTo: '18:59' };
      case 'evening':
        return { timeFrom: '19:00', timeTo: '23:59' };
      default:
        return { timeFrom: undefined, timeTo: undefined };
    }
  }, [dayPart]);

  const isInitial = date === initialDate && cinemaId === initialCinemaId && !movieId && !format && !dayPart;
  const { data: sessions = [], isFetching } = useSessionsQuery(
    {
      date,
      cinemaId: cinemaId ? cinemaId : undefined,
      movieId: movieId ? movieId : undefined,
      format: format ? format : undefined,
      timeFrom: timeRange.timeFrom,
      timeTo: timeRange.timeTo
    },
    isInitial ? initialSessions : undefined
  );

  const groupedByMovie = useMemo(() => {
    const map = new Map<string, { movie: Movie; sessions: Session[] }>();
    sessions.forEach((session) => {
      const movieObj = session.movie ?? movies.find((m) => m.id === session.movieId);
      const valid = Boolean(movieObj);
      valid && (() => {
        const current = map.get(movieObj!.id) ?? { movie: movieObj!, sessions: [] };
        current.sessions.push(session);
        map.set(movieObj!.id, current);
      })();
    });
    return [...map.values()];
  }, [sessions, movies]);

  return (
    <div>
      <div className="filter-bar" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 16 }}>
        <div className="date-strip">
          <CalendarDays size={18} style={{ color: 'var(--accent-primary)', marginRight: 4, flexShrink: 0 }} />
          {dates.map((iso) => {
            const label = formatShortDateLabel(iso, locale);
            return (
              <button
                key={iso}
                type="button"
                className={date === iso ? 'date-pill active' : 'date-pill'}
                onClick={() => setDate(iso)}
              >
                <span className="date-pill-top">{label.top}</span>
                <span className="date-pill-bottom">{label.bottom}</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <select
            aria-label="Cinema"
            className="form-select"
            style={{ width: 'auto', minWidth: 220 }}
            value={cinemaId}
            onChange={(e) => setCinemaId(e.target.value)}
          >
            <option value="">{t.schedule.allCinemas}</option>
            {cinemas.map((cinema) => (
              <option key={cinema.id} value={cinema.id}>
                {cinema.name} ({cinema.city})
              </option>
            ))}
          </select>

          <select
            aria-label="Movie"
            className="form-select"
            style={{ width: 'auto', minWidth: 220 }}
            value={movieId}
            onChange={(e) => setMovieId(e.target.value)}
          >
            <option value="">{t.schedule.allMovies}</option>
            {movies
              .filter((m) => m.status === 'now_showing')
              .map((movie) => (
                <option key={movie.id} value={movie.id}>
                  {localizeMovie(movie, locale).title}
                </option>
              ))}
          </select>

          <div className="chip-row">
            {[
              { id: '', label: t.schedule.anyTime },
              { id: 'morning', label: t.schedule.morning },
              { id: 'afternoon', label: t.schedule.afternoon },
              { id: 'evening', label: t.schedule.evening }
            ].map((part) => (
              <button
                key={part.id ? part.id : 'any'}
                type="button"
                className={dayPart === part.id ? 'filter-chip active' : 'filter-chip'}
                onClick={() => setDayPart(part.id)}
              >
                {part.label}
              </button>
            ))}
          </div>

          <div className="chip-row">
            {['', 'IMAX', '3D', '2D', 'VIP'].map((fmt) => (
              <button
                key={fmt ? fmt : 'all-fmt'}
                type="button"
                className={format === fmt ? 'filter-chip active' : 'filter-chip'}
                onClick={() => setFormat(fmt)}
              >
                {fmt ? fmt : t.schedule.allFormats}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isFetching && sessions.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[1, 2, 3].map((item) => (
            <div key={item} className="skeleton" style={{ height: 180 }} />
          ))}
        </div>
      ) : groupedByMovie.length === 0 ? (
        <div className="empty-state">
          <h3 style={{ fontSize: 19, marginBottom: 8 }}>{t.schedule.emptyTitle}</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 18 }}>{t.schedule.emptySub}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setCinemaId('');
              setMovieId('');
              setFormat('');
              setDayPart('');
            }}
          >
            {t.home.resetFilters}
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {groupedByMovie.map(({ movie, sessions: movieSessions }) => {
            const loc = localizeMovie(movie, locale);
            return (
              <article key={movie.id} className="card-panel" style={{ display: 'grid', gridTemplateColumns: '120px minmax(0, 1fr)', gap: 22, alignItems: 'start' }}>
                <Link href={`/movies/${movie.id}`} style={{ borderRadius: 12, overflow: 'hidden', aspectRatio: '2 / 3', display: 'block' }}>
                  <img src={movie.posterUrl} alt={loc.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </Link>

                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                    <Link href={`/movies/${movie.id}`} style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 20, fontWeight: 800 }}>
                      {loc.title}
                    </Link>
                    <span className="age-pill">{movie.ageRating}</span>
                    <span className="rating-pill">
                      <Star size={12} fill="currentColor" />
                      {movie.rating.toFixed(1)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                    <span>{loc.genres.join(', ')}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={13} />
                      {formatDuration(movie.durationMinutes, locale)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {movieSessions.map((session) => (
                      <Link
                        key={session.id}
                        href={`/booking/${session.id}`}
                        className="session-pill"
                        style={{ alignItems: 'flex-start', padding: '10px 14px', minWidth: 158 }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: 8 }}>
                          <span style={{ fontSize: 16, fontWeight: 800 }}>{session.time}</span>
                          <span className="format-tag">{session.format}</span>
                        </div>
                        <span className="session-pill-sub" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                          <MapPin size={11} />
                          {session.cinema?.name.replace('KinoLux — ', '') ?? 'KinoLux'}
                        </span>
                        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginTop: 5, fontSize: 11 }}>
                          <span style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>{formatPriceTjs(session.price, locale)}</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            <Ticket size={11} />
                            {session.availableSeatsCount ?? 0} {t.schedule.freeShort}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
