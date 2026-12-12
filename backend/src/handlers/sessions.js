import crypto from 'node:crypto';
import { readJson, sendJson } from '../http.js';
import { loadCinemaDb, saveCinemaDb, withDbLock } from '../store.js';
import { getAuthUser } from '../auth.js';
import { validateSessionBody } from '../validation.js';

export function getOccupiedSeatsForSession(db, sessionId) {
  const occupied = [];
  db.bookings
    .filter((b) => b.sessionId === sessionId && b.status !== 'cancelled')
    .forEach((b) => {
      b.seats.forEach((seat) => {
        occupied.push(seat.seatId);
      });
    });
  return [...new Set(occupied)];
}

function enrichSession(db, session) {
  const movie = db.movies.find((m) => m.id === session.movieId) ?? null;
  const cinema = db.cinemas.find((c) => c.id === session.cinemaId) ?? null;
  const hall = db.halls.find((h) => h.id === session.hallId) ?? null;
  const occupiedSeats = getOccupiedSeatsForSession(db, session.id);
  const totalSeats = hall ? hall.rows * hall.seatsPerRow : 0;
  return {
    ...session,
    movie,
    cinema,
    hall,
    occupiedSeats,
    availableSeatsCount: Math.max(0, totalSeats - occupiedSeats.length),
    totalSeats
  };
}

export async function listSessions(req, res, url) {
  const db = await loadCinemaDb();
  const movieId = String(url.searchParams.get('movieId') ?? '').trim();
  const cinemaId = String(url.searchParams.get('cinemaId') ?? '').trim();
  const hallId = String(url.searchParams.get('hallId') ?? '').trim();
  const date = String(url.searchParams.get('date') ?? '').trim();
  const format = String(url.searchParams.get('format') ?? '').trim().toLowerCase();
  const timeFrom = String(url.searchParams.get('timeFrom') ?? '').trim();
  const timeTo = String(url.searchParams.get('timeTo') ?? '').trim();

  const filtered = db.sessions
    .filter((session) => [
      !movieId ? true : session.movieId === movieId,
      !cinemaId ? true : session.cinemaId === cinemaId,
      !hallId ? true : session.hallId === hallId,
      !date ? true : session.date === date,
      !format ? true : String(session.format ?? '').toLowerCase().includes(format),
      !timeFrom ? true : session.time >= timeFrom,
      !timeTo ? true : session.time <= timeTo
    ].every(Boolean))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .map((session) => enrichSession(db, session));

  return sendJson(res, 200, filtered, req);
}

export async function getSession(req, res, id) {
  const db = await loadCinemaDb();
  const session = db.sessions.find((s) => s.id === id);
  switch (Boolean(session)) {
    case false:
      return sendJson(res, 404, { error: 'Сеанс не найден' }, req);
    default:
      return sendJson(res, 200, enrichSession(db, session), req);
  }
}

export async function getSessionSeats(req, res, id) {
  const db = await loadCinemaDb();
  const session = db.sessions.find((s) => s.id === id);
  switch (Boolean(session)) {
    case false:
      return sendJson(res, 404, { error: 'Сеанс не найден' }, req);
    default: {
      const hall = db.halls.find((h) => h.id === session.hallId) ?? null;
      const occupiedSeats = getOccupiedSeatsForSession(db, session.id);
      return sendJson(res, 200, {
        sessionId: session.id,
        hall,
        price: session.price,
        vipPrice: session.vipPrice,
        occupiedSeats,
        checkedAt: new Date().toISOString()
      }, req);
    }
  }
}

export async function createSession(req, res) {
  try {
    const body = await readJson(req);
    const errors = validateSessionBody(body);
    switch (errors.length > 0) {
      case true:
        return sendJson(res, 400, { error: errors[0], errors }, req);
      default:
        break;
    }

    const result = await withDbLock(async (db) => {
      const { user } = getAuthUser(req, db);
      const movie = db.movies.find((m) => m.id === body.movieId);
      const hall = db.halls.find((h) => h.id === body.hallId);
      switch (true) {
        case !user:
          return { status: 401, payload: { error: 'Требуется авторизация' } };
        case user.role !== 'admin':
          return { status: 403, payload: { error: 'Недостаточно прав' } };
        case !movie:
          return { status: 404, payload: { error: 'Фильм не найден' } };
        case !hall:
          return { status: 404, payload: { error: 'Зал не найден' } };
        default: {
          const price = Number(body.price);
          const vipRaw = Number(body.vipPrice);
          const vipPrice = Number.isFinite(vipRaw) && vipRaw > 0 ? vipRaw : Math.round(price * 1.5);
          const session = {
            id: `ses-${crypto.randomUUID().slice(0, 8)}`,
            movieId: movie.id,
            cinemaId: hall.cinemaId,
            hallId: hall.id,
            date: String(body.date).trim(),
            time: String(body.time).trim(),
            format: String(body.format ?? hall.format ?? '2D').trim(),
            price,
            vipPrice,
            language: String(body.language ?? movie.language ?? 'Русский').trim(),
            createdAt: new Date().toISOString()
          };
          db.sessions.push(session);
          await saveCinemaDb(db);
          return { status: 201, payload: enrichSession(db, session) };
        }
      }
    });
    return sendJson(res, result.status, result.payload, req);
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные сеанса' }, req);
  }
}

export async function updateSession(req, res, id) {
  try {
    const body = await readJson(req);
    const result = await withDbLock(async (db) => {
      const { user } = getAuthUser(req, db);
      const index = db.sessions.findIndex((s) => s.id === id);
      switch (true) {
        case !user:
          return { status: 401, payload: { error: 'Требуется авторизация' } };
        case user.role !== 'admin':
          return { status: 403, payload: { error: 'Недостаточно прав' } };
        case index === -1:
          return { status: 404, payload: { error: 'Сеанс не найден' } };
        default: {
          const current = db.sessions[index];
          const hallId = body.hallId !== undefined ? String(body.hallId).trim() : current.hallId;
          const hall = db.halls.find((h) => h.id === hallId);
          switch (Boolean(hall)) {
            case false:
              return { status: 404, payload: { error: 'Зал не найден' } };
            default: {
              const updated = {
                ...current,
                movieId: body.movieId !== undefined ? String(body.movieId).trim() : current.movieId,
                hallId: hall.id,
                cinemaId: hall.cinemaId,
                date: body.date !== undefined ? String(body.date).trim() : current.date,
                time: body.time !== undefined ? String(body.time).trim() : current.time,
                format: body.format !== undefined ? String(body.format).trim() : current.format,
                price: body.price !== undefined ? Number(body.price) : current.price,
                vipPrice: body.vipPrice !== undefined ? Number(body.vipPrice) : current.vipPrice,
                language: body.language !== undefined ? String(body.language).trim() : current.language
              };
              const errors = validateSessionBody(updated);
              switch (errors.length > 0) {
                case true:
                  return { status: 400, payload: { error: errors[0], errors } };
                default: {
                  db.sessions[index] = updated;
                  await saveCinemaDb(db);
                  return { status: 200, payload: enrichSession(db, updated) };
                }
              }
            }
          }
        }
      }
    });
    return sendJson(res, result.status, result.payload, req);
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные сеанса' }, req);
  }
}

export async function deleteSession(req, res, id) {
  const result = await withDbLock(async (db) => {
    const { user } = getAuthUser(req, db);
    const exists = db.sessions.some((s) => s.id === id);
    switch (true) {
      case !user:
        return { status: 401, payload: { error: 'Требуется авторизация' } };
      case user.role !== 'admin':
        return { status: 403, payload: { error: 'Недостаточно прав' } };
      case !exists:
        return { status: 404, payload: { error: 'Сеанс не найден' } };
      default: {
        db.sessions = db.sessions.filter((s) => s.id !== id);
        await saveCinemaDb(db);
        return { status: 200, payload: { message: 'Сеанс удалён', id } };
      }
    }
  });
  return sendJson(res, result.status, result.payload, req);
}
