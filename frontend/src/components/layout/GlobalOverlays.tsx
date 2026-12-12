'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Star, X } from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';
import { useLocale } from '@/components/providers/LocaleProvider';
import { useMoviesQuery } from '@/hooks/useCinemaQueries';
import { formatDuration } from '@/lib/format';
import { localizeMovie } from '@/lib/i18n';

export function GlobalOverlays() {
  const { locale, t } = useLocale();
  const searchModalOpen = useUiStore((s) => s.searchModalOpen);
  const setSearchModalOpen = useUiStore((s) => s.setSearchModalOpen);
  const trailerModal = useUiStore((s) => s.trailerModal);
  const closeTrailer = useUiStore((s) => s.closeTrailer);
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);
  const [query, setQuery] = useState('');

  const { data: movies = [], isFetching } = useMoviesQuery({ search: query });

  return (
    <>
      {searchModalOpen && (
        <div className="modal-backdrop" onClick={() => setSearchModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 20, fontWeight: 800 }}>
                {t.nav.searchTitle}
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close"
                onClick={() => setSearchModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ position: 'relative', marginBottom: 18 }}>
              <Search
                size={18}
                style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                autoFocus
                className="form-input"
                style={{ paddingLeft: 42 }}
                placeholder={t.nav.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 420, overflowY: 'auto' }}>
              {isFetching && (
                <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14 }}>
                  {t.nav.searching}
                </div>
              )}

              {!isFetching && movies.length === 0 && (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14 }}>
                  {t.nav.nothingFound}
                </div>
              )}

              {movies.slice(0, 8).map((movie) => {
                const loc = localizeMovie(movie, locale);
                return (
                  <Link
                    key={movie.id}
                    href={`/movies/${movie.id}`}
                    onClick={() => setSearchModalOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: 10,
                      borderRadius: 12,
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-subtle)'
                    }}
                  >
                    <img
                      src={movie.posterUrl}
                      alt={loc.title}
                      style={{ width: 48, height: 70, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: '#fff' }}>{loc.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                        {loc.genres.join(', ')} • {formatDuration(movie.durationMinutes, locale)} • {movie.ageRating}
                      </div>
                    </div>
                    <span className="rating-pill">
                      <Star size={12} fill="currentColor" />
                      {movie.rating.toFixed(1)}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {trailerModal.open && (
        <div className="modal-backdrop" onClick={closeTrailer}>
          <div className="modal-card" style={{ maxWidth: 860 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 18, fontWeight: 800 }}>
                {t.nav.trailerPrefix}: {trailerModal.title}
              </h2>
              <button type="button" className="icon-btn" aria-label="Close" onClick={closeTrailer}>
                <X size={18} />
              </button>
            </div>
            <div style={{ position: 'relative', aspectRatio: '16 / 9', borderRadius: 14, overflow: 'hidden', background: '#000' }}>
              <iframe
                src={trailerModal.url}
                title={trailerModal.title}
                style={{ width: '100%', height: '100%', border: 0 }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {toasts.length > 0 && (
        <div className="toast-stack" role="status" aria-live="polite">
          {toasts.map((toast) => (
            <div key={toast.id} className={`toast-item ${toast.type}`}>
              <span>{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                aria-label="Close"
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
