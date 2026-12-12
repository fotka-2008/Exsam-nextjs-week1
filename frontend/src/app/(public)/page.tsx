import Link from 'next/link';
import { ArrowRight, Clock, MapPin, Phone, Sparkles } from 'lucide-react';
import { fetchCinemas, fetchMovies, fetchSessions } from '@/services/cinemaService';
import { getTodayIso } from '@/lib/format';
import { getServerLocale } from '@/lib/localeServer';
import { getDictionary } from '@/lib/i18n';
import { HeroSlider } from '@/components/movies/HeroSlider';
import { HomeAfishaSection } from '@/components/movies/HomeAfishaSection';
import { MovieCard } from '@/components/movies/MovieCard';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const today = getTodayIso();
  const [locale, movies, cinemas, todaySessions] = await Promise.all([
    getServerLocale(),
    fetchMovies({}),
    fetchCinemas(),
    fetchSessions({ date: today })
  ]);
  const t = getDictionary(locale);

  const nowShowing = movies.filter((m) => m.status === 'now_showing');
  const popularMovies = movies.filter((m) => m.isPopular).slice(0, 4);
  const comingSoonMovies = movies.filter((m) => m.status === 'coming_soon').slice(0, 4);

  return (
    <>
      <HeroSlider movies={nowShowing} />

      <HomeAfishaSection
        movies={movies}
        cinemas={cinemas}
        initialSessions={todaySessions}
        initialDate={today}
      />

      <section className="section" style={{ background: 'rgba(255, 255, 255, 0.015)', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{t.home.popularTitle}</h2>
              <p className="section-subtitle">{t.home.popularSub}</p>
            </div>
            <Link href="/popular" className="btn btn-secondary btn-sm">
              <span>{t.home.allPopular}</span>
              <ArrowRight size={15} />
            </Link>
          </div>
          <div className="movies-grid">
            {popularMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="badge badge-gold" style={{ marginBottom: 8 }}>
                <Sparkles size={12} />
                {t.home.premieresBadge}
              </div>
              <h2 className="section-title">{t.home.comingSoonTitle}</h2>
              <p className="section-subtitle">{t.home.comingSoonSub}</p>
            </div>
            <Link href="/new" className="btn btn-secondary btn-sm">
              <span>{t.home.allNew}</span>
              <ArrowRight size={15} />
            </Link>
          </div>
          <div className="movies-grid">
            {comingSoonMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{t.home.cinemasTitle}</h2>
              <p className="section-subtitle">{t.home.cinemasSub}</p>
            </div>
            <Link href="/cinemas" className="btn btn-secondary btn-sm">
              <span>{t.home.moreHalls}</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="cinemas-grid">
            {cinemas.map((cinema) => (
              <article key={cinema.id} className="cinema-card">
                <div className="cinema-card-cover">
                  <img src={cinema.imageUrl} alt={cinema.name} />
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 0%, rgba(17,19,28,0.95) 100%)', display: 'flex', alignItems: 'flex-end', padding: 18 }}>
                    <span className="badge badge-red">{cinema.city}</span>
                  </div>
                </div>
                <div className="cinema-card-body">
                  <h3 style={{ fontFamily: 'var(--font-montserrat), sans-serif', fontSize: 19, fontWeight: 800 }}>
                    {cinema.name}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                      <MapPin size={15} style={{ color: 'var(--accent-primary)', flexShrink: 0, marginTop: 2 }} />
                      {cinema.address}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <Phone size={14} style={{ color: 'var(--accent-gold)' }} />
                      {cinema.phone}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <Clock size={14} style={{ color: 'var(--accent-gold)' }} />
                      {cinema.workingHours} • {cinema.hallsCount ?? 0} {t.home.hallsCount}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                    {(cinema.amenities ?? []).slice(0, 4).map((tag) => (
                      <span key={tag} className="badge badge-muted">{tag}</span>
                    ))}
                  </div>
                  <div style={{ marginTop: 'auto', paddingTop: 10 }}>
                    <Link href={`/schedule?cinemaId=${cinema.id}`} className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                      {t.home.viewSchedule}
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
