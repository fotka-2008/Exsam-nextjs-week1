'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Clock, Play, Star, Ticket } from 'lucide-react';
import { useUiStore } from '@/store/useUiStore';
import { useLocale } from '@/components/providers/LocaleProvider';
import { formatDuration } from '@/lib/format';
import { localizeMovie } from '@/lib/i18n';
import type { Movie } from '@/types/cinema';

export function HeroSlider({ movies }: { movies: Movie[] }) {
  const { locale, t } = useLocale();
  const slides = movies.slice(0, 5);
  const [index, setIndex] = useState(0);
  const openTrailer = useUiStore((s) => s.openTrailer);

  useEffect(() => {
    const canRotate = slides.length > 1;
    const timer = canRotate
      ? setInterval(() => {
          setIndex((prev) => (prev + 1) % slides.length);
        }, 7000)
      : null;
    return () => {
      timer && clearInterval(timer);
    };
  }, [slides.length]);

  const activeMovie = slides[index] ?? slides[0];
  switch (Boolean(activeMovie)) {
    case false:
      return null;
    default:
      break;
  }

  const loc = localizeMovie(activeMovie, locale);
  const goPrev = () => setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setIndex((prev) => (prev + 1) % slides.length);

  return (
    <section className="hero-section">
      <div className="hero-backdrop">
        <img src={activeMovie.backdropUrl} alt={loc.title} />
        <div className="hero-vignette" />
      </div>

      <div className="container hero-content">
        <div>
          <div className="hero-badges">
            <span className="badge badge-red">{t.hero.nowShowingBadge}</span>
            <span className="badge badge-gold">
              <Star size={12} fill="currentColor" />
              {activeMovie.rating.toFixed(1)}
            </span>
            <span className="badge badge-glass">{activeMovie.ageRating}</span>
            {(activeMovie.formats ?? []).map((fmt) => (
              <span key={fmt} className="badge badge-glass">{fmt}</span>
            ))}
          </div>

          <h1 className="hero-title">{loc.title}</h1>

          <div className="hero-meta">
            <span>{loc.genres.join(' • ')}</span>
            <span>|</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Clock size={14} />
              {formatDuration(activeMovie.durationMinutes, locale)}
            </span>
            <span>|</span>
            <span>{activeMovie.country}, {activeMovie.year}</span>
          </div>

          <p className="hero-desc">{loc.description}</p>

          <div className="hero-actions">
            <Link href={`/movies/${activeMovie.id}`} className="btn btn-primary btn-lg">
              <Ticket size={18} />
              <span>{t.hero.buyTicket}</span>
            </Link>

            {activeMovie.trailerUrl && (
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={() => openTrailer(loc.title, activeMovie.trailerUrl)}
              >
                <Play size={17} fill="currentColor" />
                <span>{t.hero.watchTrailer}</span>
              </button>
            )}

            <Link href="/schedule" className="btn btn-ghost btn-lg">
              {t.hero.allSessions}
            </Link>
          </div>

          {slides.length > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 28 }}>
              <div className="hero-slider-dots" style={{ marginTop: 0 }}>
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`${idx + 1}: ${slide.title}`}
                    className={idx === index ? 'hero-dot active' : 'hero-dot'}
                    onClick={() => setIndex(idx)}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
                <button type="button" className="icon-btn" aria-label="Previous" onClick={goPrev}>
                  <ChevronLeft size={18} />
                </button>
                <button type="button" className="icon-btn" aria-label="Next" onClick={goNext}>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>

        <Link href={`/movies/${activeMovie.id}`} className="hero-poster-card">
          <img src={activeMovie.posterUrl} alt={loc.title} />
        </Link>
      </div>
    </section>
  );
}
