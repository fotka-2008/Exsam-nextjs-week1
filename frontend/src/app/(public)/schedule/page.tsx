import { fetchCinemas, fetchMovies, fetchSessions } from '@/services/cinemaService';
import { getTodayIso } from '@/lib/format';
import { getServerLocale } from '@/lib/localeServer';
import { getDictionary } from '@/lib/i18n';
import { ScheduleExplorer } from '@/components/schedule/ScheduleExplorer';

export const dynamic = 'force-dynamic';

export default async function SchedulePage({
  searchParams
}: {
  searchParams: Promise<{ cinemaId?: string; date?: string }>;
}) {
  const query = await searchParams;
  const initialDate = query.date ? query.date : getTodayIso();
  const initialCinemaId = query.cinemaId ? query.cinemaId : '';

  const [locale, sessions, cinemas, movies] = await Promise.all([
    getServerLocale(),
    fetchSessions({
      date: initialDate,
      cinemaId: initialCinemaId ? initialCinemaId : undefined
    }),
    fetchCinemas(),
    fetchMovies({})
  ]);
  const t = getDictionary(locale);

  return (
    <div className="container" style={{ paddingTop: 36, paddingBottom: 60 }}>
      <div className="section-header">
        <div>
          <h1 className="section-title">{t.schedule.title}</h1>
          <p className="section-subtitle">{t.schedule.subtitle}</p>
        </div>
      </div>

      <ScheduleExplorer
        initialSessions={sessions}
        initialDate={initialDate}
        initialCinemaId={initialCinemaId}
        cinemas={cinemas}
        movies={movies}
      />
    </div>
  );
}
