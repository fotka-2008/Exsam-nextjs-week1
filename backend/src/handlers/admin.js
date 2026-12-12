import { sendJson } from '../http.js';
import { loadCinemaDb } from '../store.js';
import { getAuthUser } from '../auth.js';

export async function getAdminDashboard(req, res) {
  const db = await loadCinemaDb();
  const { user } = getAuthUser(req, db);
  switch (true) {
    case !user:
      return sendJson(res, 401, { error: 'Требуется авторизация' }, req);
    case user.role !== 'admin':
      return sendJson(res, 403, { error: 'Недостаточно прав' }, req);
    default: {
      const activeBookings = db.bookings.filter((b) => b.status !== 'cancelled');
      const totalRevenue = activeBookings.reduce((sum, b) => sum + Number(b.totalPrice ?? 0), 0);
      const totalTickets = activeBookings.reduce((sum, b) => sum + (b.seats?.length ?? 0), 0);

      const statusStats = {
        confirmed: db.bookings.filter((b) => b.status === 'confirmed').length,
        pending: db.bookings.filter((b) => b.status === 'pending').length,
        completed: db.bookings.filter((b) => b.status === 'completed').length,
        cancelled: db.bookings.filter((b) => b.status === 'cancelled').length
      };

      const movieStatsMap = new Map();
      activeBookings.forEach((b) => {
        const prev = movieStatsMap.get(b.movieId) ?? { tickets: 0, revenue: 0, bookings: 0 };
        movieStatsMap.set(b.movieId, {
          tickets: prev.tickets + b.seats.length,
          revenue: prev.revenue + b.totalPrice,
          bookings: prev.bookings + 1
        });
      });

      const popularMovies = db.movies
        .map((movie) => {
          const stats = movieStatsMap.get(movie.id) ?? { tickets: 0, revenue: 0, bookings: 0 };
          return {
            id: movie.id,
            title: movie.title,
            posterUrl: movie.posterUrl,
            rating: movie.rating,
            status: movie.status,
            tickets: stats.tickets,
            revenue: stats.revenue,
            bookings: stats.bookings
          };
        })
        .sort((a, b) => (b.revenue - a.revenue) ? (b.revenue - a.revenue) : b.rating - a.rating)
        .slice(0, 6);

      const dailyMap = new Map();
      db.sessions.forEach((s) => {
        !dailyMap.has(s.date) && dailyMap.set(s.date, { date: s.date, bookings: 0, revenue: 0, tickets: 0 });
      });
      activeBookings.forEach((b) => {
        const entry = dailyMap.get(b.date) ?? { date: b.date, bookings: 0, revenue: 0, tickets: 0 };
        entry.bookings += 1;
        entry.revenue += b.totalPrice;
        entry.tickets += b.seats.length;
        dailyMap.set(b.date, entry);
      });

      const dailyStats = [...dailyMap.values()]
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 7);

      const recentBookings = db.bookings
        .slice(0, 8)
        .map((b) => ({
          ...b,
          movieTitle: db.movies.find((m) => m.id === b.movieId)?.title ?? 'Фильм',
          cinemaName: db.cinemas.find((c) => c.id === b.cinemaId)?.name ?? 'Кинотеатр',
          hallName: db.halls.find((h) => h.id === b.hallId)?.name ?? 'Зал'
        }));

      return sendJson(res, 200, {
        counts: {
          movies: db.movies.length,
          cinemas: db.cinemas.length,
          halls: db.halls.length,
          sessions: db.sessions.length,
          bookings: db.bookings.length,
          users: db.users.length
        },
        totalRevenue,
        totalTickets,
        statusStats,
        dailyStats,
        popularMovies,
        recentBookings
      }, req);
    }
  }
}
