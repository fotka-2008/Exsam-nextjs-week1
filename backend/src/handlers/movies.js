import crypto from 'node:crypto';
import { readJson, sendJson } from '../http.js';
import { loadCinemaDb, saveCinemaDb, withDbLock } from '../store.js';
import { getAuthUser } from '../auth.js';
import { validateMovieBody } from '../validation.js';

function slugify(title) {
  const base = String(title ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9а-яё\s-]/gi, '')
    .trim()
    .replace(/\s+/g, '-');
  return base ? `${base}-${Date.now().toString(36)}` : `movie-${Date.now().toString(36)}`;
}

function normalizeStringArray(input) {
  const rawList = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(',')
      : [];
  return rawList.map((item) => String(item).trim()).filter(Boolean);
}

export async function listMovies(req, res, url) {
  const db = await loadCinemaDb();
  const search = String(url.searchParams.get('search') ?? '').trim().toLowerCase();
  const genre = String(url.searchParams.get('genre') ?? '').trim().toLowerCase();
  const category = String(url.searchParams.get('category') ?? '').trim().toLowerCase();
  const status = String(url.searchParams.get('status') ?? '').trim().toLowerCase();
  const format = String(url.searchParams.get('format') ?? '').trim().toLowerCase();
  const popular = url.searchParams.get('popular');
  const isNew = url.searchParams.get('isNew');
  const sort = String(url.searchParams.get('sort') ?? 'default');

  const bookingCounts = new Map();
  db.bookings.forEach((b) => {
    const active = b.status !== 'cancelled';
    active && bookingCounts.set(b.movieId, (bookingCounts.get(b.movieId) ?? 0) + b.seats.length);
  });

  const filtered = db.movies.filter((movie) => {
    const matchesSearch = !search
      ? true
      : [
          movie.title.toLowerCase().includes(search),
          String(movie.originalTitle ?? '').toLowerCase().includes(search),
          movie.description.toLowerCase().includes(search),
          movie.genres.some((g) => g.toLowerCase().includes(search)),
          String(movie.director ?? '').toLowerCase().includes(search)
        ].some(Boolean);
    const matchesGenre = !genre ? true : movie.genres.some((g) => g.toLowerCase() === genre);
    const matchesCategory = !category ? true : String(movie.category ?? '').toLowerCase() === category;
    const matchesStatus = !status ? true : movie.status.toLowerCase() === status;
    const matchesFormat = !format ? true : (movie.formats ?? []).some((f) => f.toLowerCase().includes(format));
    const matchesPopular = popular === 'true' ? Boolean(movie.isPopular) : true;
    const matchesNew = isNew === 'true' ? Boolean(movie.isNew) : true;
    return [
      matchesSearch,
      matchesGenre,
      matchesCategory,
      matchesStatus,
      matchesFormat,
      matchesPopular,
      matchesNew
    ].every(Boolean);
  });

  const enriched = filtered.map((movie) => ({
    ...movie,
    ticketsSold: bookingCounts.get(movie.id) ?? 0,
    sessionsCount: db.sessions.filter((s) => s.movieId === movie.id).length
  }));

  switch (sort) {
    case 'rating':
      enriched.sort((a, b) => Number(b.rating) - Number(a.rating));
      break;
    case 'popular':
      enriched.sort((a, b) => (b.ticketsSold - a.ticketsSold) ? (b.ticketsSold - a.ticketsSold) : Number(b.rating) - Number(a.rating));
      break;
    case 'newest':
      enriched.sort((a, b) => String(b.releaseDate).localeCompare(String(a.releaseDate)));
      break;
    case 'title':
      enriched.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
      break;
    default:
      break;
  }

  return sendJson(res, 200, enriched, req);
}

export async function getMovie(req, res, id) {
  const db = await loadCinemaDb();
  const movie = db.movies.find((item) => item.id === id ? true : item.slug === id);
  switch (Boolean(movie)) {
    case false:
      return sendJson(res, 404, { error: 'Фильм не найден' }, req);
    default: {
      const sessions = db.sessions
        .filter((s) => s.movieId === movie.id)
        .map((s) => {
          const cinema = db.cinemas.find((c) => c.id === s.cinemaId) ?? null;
          const hall = db.halls.find((h) => h.id === s.hallId) ?? null;
          return { ...s, cinema, hall };
        });
      return sendJson(res, 200, { ...movie, sessions }, req);
    }
  }
}

export async function createMovie(req, res) {
  try {
    const body = await readJson(req);
    const payload = {
      ...body,
      genres: normalizeStringArray(body.genres),
      cast: normalizeStringArray(body.cast),
      formats: normalizeStringArray(body.formats)
    };
    const errors = validateMovieBody(payload);
    switch (errors.length > 0) {
      case true:
        return sendJson(res, 400, { error: errors[0], errors }, req);
      default:
        break;
    }

    const result = await withDbLock(async (db) => {
      const { user } = getAuthUser(req, db);
      switch (true) {
        case !user:
          return { status: 401, payload: { error: 'Требуется авторизация' } };
        case user.role !== 'admin':
          return { status: 403, payload: { error: 'Недостаточно прав' } };
        default: {
          const poster = String(payload.posterUrl ?? '').trim();
          const finalPoster = poster ? poster : '/posters/dune-echo.jpg';
          const movie = {
            id: `mov-${crypto.randomUUID().slice(0, 8)}`,
            title: String(payload.title).trim(),
            originalTitle: String(payload.originalTitle ?? payload.title).trim(),
            slug: slugify(payload.title),
            posterUrl: finalPoster,
            backdropUrl: String(payload.backdropUrl ?? '').trim() ? String(payload.backdropUrl).trim() : finalPoster,
            description: String(payload.description).trim(),
            genres: payload.genres,
            category: String(payload.category ?? 'blockbuster').trim(),
            durationMinutes: Number(payload.durationMinutes),
            ageRating: String(payload.ageRating ?? '12+').trim(),
            rating: Number(payload.rating ?? 8.0),
            country: String(payload.country ?? 'США').trim(),
            year: Number(payload.year ?? 2026),
            director: String(payload.director ?? 'Не указан').trim(),
            cast: payload.cast,
            trailerUrl: String(payload.trailerUrl ?? '').trim(),
            releaseDate: String(payload.releaseDate ?? new Date().toISOString().slice(0, 10)).trim(),
            status: String(payload.status ?? 'now_showing').trim(),
            isPopular: Boolean(payload.isPopular),
            isNew: Boolean(payload.isNew),
            formats: payload.formats.length > 0 ? payload.formats : ['2D'],
            language: String(payload.language ?? 'Русский').trim(),
            createdAt: new Date().toISOString()
          };
          db.movies.unshift(movie);
          await saveCinemaDb(db);
          return { status: 201, payload: movie };
        }
      }
    });
    return sendJson(res, result.status, result.payload, req);
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные фильма' }, req);
  }
}

export async function updateMovie(req, res, id) {
  try {
    const body = await readJson(req);
    const payload = {
      ...body,
      genres: body.genres !== undefined ? normalizeStringArray(body.genres) : undefined,
      cast: body.cast !== undefined ? normalizeStringArray(body.cast) : undefined,
      formats: body.formats !== undefined ? normalizeStringArray(body.formats) : undefined
    };

    const result = await withDbLock(async (db) => {
      const { user } = getAuthUser(req, db);
      const index = db.movies.findIndex((m) => m.id === id);
      switch (true) {
        case !user:
          return { status: 401, payload: { error: 'Требуется авторизация' } };
        case user.role !== 'admin':
          return { status: 403, payload: { error: 'Недостаточно прав' } };
        case index === -1:
          return { status: 404, payload: { error: 'Фильм не найден' } };
        default: {
          const current = db.movies[index];
          const updated = {
            ...current,
            title: payload.title !== undefined ? String(payload.title).trim() : current.title,
            originalTitle: payload.originalTitle !== undefined ? String(payload.originalTitle).trim() : current.originalTitle,
            posterUrl: payload.posterUrl !== undefined ? String(payload.posterUrl).trim() : current.posterUrl,
            backdropUrl: payload.backdropUrl !== undefined ? String(payload.backdropUrl).trim() : current.backdropUrl,
            description: payload.description !== undefined ? String(payload.description).trim() : current.description,
            genres: payload.genres !== undefined ? payload.genres : current.genres,
            category: payload.category !== undefined ? String(payload.category).trim() : current.category,
            durationMinutes: payload.durationMinutes !== undefined ? Number(payload.durationMinutes) : current.durationMinutes,
            ageRating: payload.ageRating !== undefined ? String(payload.ageRating).trim() : current.ageRating,
            rating: payload.rating !== undefined ? Number(payload.rating) : current.rating,
            country: payload.country !== undefined ? String(payload.country).trim() : current.country,
            year: payload.year !== undefined ? Number(payload.year) : current.year,
            director: payload.director !== undefined ? String(payload.director).trim() : current.director,
            cast: payload.cast !== undefined ? payload.cast : current.cast,
            trailerUrl: payload.trailerUrl !== undefined ? String(payload.trailerUrl).trim() : current.trailerUrl,
            releaseDate: payload.releaseDate !== undefined ? String(payload.releaseDate).trim() : current.releaseDate,
            status: payload.status !== undefined ? String(payload.status).trim() : current.status,
            isPopular: payload.isPopular !== undefined ? Boolean(payload.isPopular) : current.isPopular,
            isNew: payload.isNew !== undefined ? Boolean(payload.isNew) : current.isNew,
            formats: payload.formats !== undefined && payload.formats.length > 0 ? payload.formats : current.formats,
            language: payload.language !== undefined ? String(payload.language).trim() : current.language
          };
          const errors = validateMovieBody(updated);
          switch (errors.length > 0) {
            case true:
              return { status: 400, payload: { error: errors[0], errors } };
            default: {
              db.movies[index] = updated;
              await saveCinemaDb(db);
              return { status: 200, payload: updated };
            }
          }
        }
      }
    });
    return sendJson(res, result.status, result.payload, req);
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные обновления' }, req);
  }
}

export async function deleteMovie(req, res, id) {
  const result = await withDbLock(async (db) => {
    const { user } = getAuthUser(req, db);
    const exists = db.movies.some((m) => m.id === id);
    switch (true) {
      case !user:
        return { status: 401, payload: { error: 'Требуется авторизация' } };
      case user.role !== 'admin':
        return { status: 403, payload: { error: 'Недостаточно прав' } };
      case !exists:
        return { status: 404, payload: { error: 'Фильм не найден' } };
      default: {
        db.movies = db.movies.filter((m) => m.id !== id);
        db.sessions = db.sessions.filter((s) => s.movieId !== id);
        await saveCinemaDb(db);
        return { status: 200, payload: { message: 'Фильм удалён', id } };
      }
    }
  });
  return sendJson(res, result.status, result.payload, req);
}
