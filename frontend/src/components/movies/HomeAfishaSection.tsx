'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarDays, MapPin } from 'lucide-react';
import { useSessionsQuery } from '@/hooks/useCinemaQueries';
import { useLocale } from '@/components/providers/LocaleProvider';
import { formatShortDateLabel, getOffsetDateIso } from '@/lib/format';
import { MovieCard } from './MovieCard';
import type { Cinema, Movie, Session } from '@/types/cinema';

interface HomeAfishaSectionProps {
  movies: Movie[];
  cinemas: Cinema[];
  initialSessions: Session[];
  initialDate: string;
}

export function HomeAfishaSection({
  movies,
  cinemas,
  initialSessions,
  initialDate
}: HomeAfishaSectionProps) {
  const { locale, t } = useLocale();
  const dates = useMemo(() => [0, 1, 2, 3, 4].map((d) => getOffsetDateIso(d)), []);
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [selectedCinemaId, setSelectedCinemaId] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('');

  const isInitial = selectedDate === initialDate && !selectedCinemaId && !selectedFormat;
  const { data: sessions = [], isFetching } = useSessionsQuery(
    {
      date: selectedDate,
      cinemaId: selectedCinemaId ? selectedCinemaId : undefined,
      format: selectedFormat ? selectedFormat : undefined
    },
    isInitial ? initialSessions : undefined
  );

  const sessionsByMovie = useMemo(() => {
    const map = new Map<string, Session[]>();
    sessions.forEach((session) => {
      const existing = map.get(session.movieId) ?? [];
      map.set(session.movieId, [...existing, session]);
    });
    return map;
  }, [sessions]);

  const nowShowingMovies = useMemo(() => {
    const base = movies.filter((m) => m.status === 'now_showing');
    const hasFilter = Boolean(selectedCinemaId) ? true : Boolean(selectedFormat);
    return hasFilter ? base.filter((m) => (sessionsByMovie.get(m.id) ?? []).length > 0) : base;
  }, [movies, selectedCinemaId, selectedFormat, sessionsByMovie]);

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">{t.home.afishaTitle}</h2>
            <p className="section-subtitle">{t.home.afishaSub}</p>
          </div>
          <Link href="/schedule" className="btn btn-secondary btn-sm">
            <span>{t.home.fullSchedule}</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="filter-bar">
          <div className="date-strip" role="tablist" aria-label="Date">
            <CalendarDays size={18} style={{ color: 'var(--accent-primary)', flexShrink: 0, marginRight: 4 }} />
            {dates.map((iso) => {
              const label = formatShortDateLabel(iso, locale);
              return (
                <button
                  key={iso}
                  type="button"
                  className={selectedDate === iso ? 'date-pill active' : 'date-pill'}
                  onClick={() => setSelectedDate(iso)}
                >
                  <span className="date-pill-top">{label.top}</span>
                  <span className="date-pill-bottom">{label.bottom}</span>
                </button>
              );
            })}
          </div>

          <div className="chip-row">
            <MapPin size={16} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
            <select
              aria-label="Cinema"
              className="form-select"
              style={{ width: 'auto', minWidth: 210, padding: '8px 12px' }}
              value={selectedCinemaId}
              onChange={(e) => setSelectedCinemaId(e.target.value)}
            >
              <option value="">{t.home.allCinemas}</option>
              {cinemas.map((cinema) => (
                <option key={cinema.id} value={cinema.id}>
                  {cinema.name} ({cinema.city})
                </option>
              ))}
            </select>

            {['', 'IMAX', '3D', '2D', 'VIP'].map((fmt) => (
              <button
                key={fmt ? fmt : 'all'}
                type="button"
                className={selectedFormat === fmt ? 'filter-chip active' : 'filter-chip'}
                onClick={() => setSelectedFormat(fmt)}
              >
                {fmt ? fmt : t.home.allFormats}
              </button>
            ))}
          </div>
        </div>

        {isFetching && sessions.length === 0 ? (
          <div className="movies-grid">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="skeleton" style={{ aspectRatio: '2 / 3' }} />
            ))}
          </div>
        ) : nowShowingMovies.length === 0 ? (
          <div className="empty-state">
            <h3 style={{ fontSize: 19, marginBottom: 8 }}>{t.home.noSessionsTitle}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 18 }}>{t.home.noSessionsSub}</p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setSelectedCinemaId('');
                setSelectedFormat('');
              }}
            >
              {t.home.resetFilters}
            </button>
          </div>
        ) : (
          <div className="movies-grid">
            {nowShowingMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                sessions={sessionsByMovie.get(movie.id) ?? []}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
