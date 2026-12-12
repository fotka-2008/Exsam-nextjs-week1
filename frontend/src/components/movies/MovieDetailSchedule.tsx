'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, MapPin, Play, Ticket } from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';
import { useLocale } from '@/components/providers/LocaleProvider';
import { formatPriceTjs, formatShortDateLabel, getOffsetDateIso } from '@/lib/format';
import { localizeMovie } from '@/lib/i18n';
import type { Cinema, Movie, Session } from '@/types/cinema';

export function MovieTrailerButton({ title, url }: { title: string; url: string }) {
  const openTrailer = useUiStore((s) => s.openTrailer);
  const { t } = useLocale();
  return url ? (
    <button
      type="button"
      className="btn btn-secondary"
      onClick={() => openTrailer(title, url)}
    >
      <Play size={16} fill="currentColor" />
      <span>{t.hero.watchTrailer}</span>
    </button>
  ) : null;
}

export function MovieDetailSchedule({
  movie,
  sessions,
  cinemas
}: {
  movie: Movie;
  sessions: Session[];
  cinemas: Cinema[];
}) {
  const { locale, t } = useLocale();
  const loc = localizeMovie(movie, locale);

  const availableDates = useMemo(() => {
    const unique = [...new Set(sessions.map((s) => s.date))].sort();
    return unique.length > 0 ? unique : [0, 1, 2].map((d) => getOffsetDateIso(d));
  }, [sessions]);

  const [selectedDate, setSelectedDate] = useState(availableDates[0] ?? '');
  const [selectedCinemaId, setSelectedCinemaId] = useState('');

  const filteredSessions = useMemo(
    () =>
      sessions
        .filter((s) => s.date === selectedDate)
        .filter((s) => (selectedCinemaId ? s.cinemaId === selectedCinemaId : true))
        .sort((a, b) => a.time.localeCompare(b.time)),
    [sessions, selectedDate, selectedCinemaId]
  );

  const groupedByCinema = useMemo(() => {
    const groups = new Map<string, { cinema: Cinema | null; items: Session[] }>();
    filteredSessions.forEach((session) => {
      const key = session.cinemaId;
      const existing = groups.get(key) ?? {
        cinema: session.cinema ?? cinemas.find((c) => c.id === key) ?? null,
        items: []
      };
      existing.items.push(session);
      groups.set(key, existing);
    });
    return [...groups.values()];
  }, [filteredSessions, cinemas]);

  return (
    <section className="section" id="sessions">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">{t.detail.scheduleFor} — {loc.title}</h2>
            <p className="section-subtitle">{t.detail.scheduleSub}</p>
          </div>
        </div>

        <div className="filter-bar">
          <div className="date-strip">
            <CalendarDays size={18} style={{ color: 'var(--accent-primary)', marginRight: 4, flexShrink: 0 }} />
            {availableDates.map((iso) => {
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
            <button
              type="button"
              className={!selectedCinemaId ? 'filter-chip active' : 'filter-chip'}
              onClick={() => setSelectedCinemaId('')}
            >
              {t.detail.allCinemas}
            </button>
            {cinemas.map((cinema) => (
              <button
                key={cinema.id}
                type="button"
                className={selectedCinemaId === cinema.id ? 'filter-chip active' : 'filter-chip'}
                onClick={() => setSelectedCinemaId(cinema.id)}
              >
                {cinema.name}
              </button>
            ))}
          </div>
        </div>

        {groupedByCinema.length === 0 ? (
          <div className="empty-state">
            <h3 style={{ fontSize: 18, marginBottom: 8 }}>
              {movie.status === 'coming_soon' ? t.detail.comingSoonNote : t.detail.noSessionsDate}
            </h3>
            <p style={{ color: 'var(--text-secondary)' }}>{t.detail.noSessionsHint}</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {groupedByCinema.map(({ cinema, items }) => (
              <div key={cinema?.id ?? items[0].cinemaId} className="card-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 18, fontWeight: 800 }}>
                      {cinema?.name ?? 'KinoLux'}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                      <MapPin size={14} style={{ color: 'var(--accent-primary)' }} />
                      <span>{cinema?.address ?? 'Dushanbe'}</span>
                    </div>
                  </div>
                  <span className="badge badge-glass">{items.length} {t.detail.sessionsUnit}</span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  {items.map((session) => (
                    <Link
                      key={session.id}
                      href={`/booking/${session.id}`}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                        padding: '12px 18px',
                        minWidth: 146,
                        borderRadius: 13,
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-strong)',
                        transition: 'all 0.2s ease'
                      }}
                      className="session-pill"
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, width: '100%' }}>
                        <span style={{ fontSize: 18, fontWeight: 800 }}>{session.time}</span>
                        <span className="format-tag">{session.format}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', width: '100%', textAlign: 'left' }}>
                        {session.hall?.name ?? 'Hall'}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: 4, fontSize: 12 }}>
                        <span style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>
                          {t.detail.fromPrice} {formatPriceTjs(session.price, locale)}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Ticket size={12} />
                          {t.detail.seatsLabel}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
