import crypto from 'node:crypto';
import { readJson, sendJson } from '../http.js';
import { loadCinemaDb, saveCinemaDb, withDbLock } from '../store.js';
import { getAuthUser } from '../auth.js';
import { validateCinemaBody } from '../validation.js';

function normalizeAmenities(input) {
  const list = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(',')
      : [];
  return list.map((item) => String(item).trim()).filter(Boolean);
}

export async function listCinemas(req, res) {
  const db = await loadCinemaDb();
  const data = db.cinemas.map((cinema) => {
    const halls = db.halls.filter((h) => h.cinemaId === cinema.id);
    const sessionsCount = db.sessions.filter((s) => s.cinemaId === cinema.id).length;
    return { ...cinema, halls, hallsCount: halls.length, sessionsCount };
  });
  return sendJson(res, 200, data, req);
}

export async function getCinema(req, res, id) {
  const db = await loadCinemaDb();
  const cinema = db.cinemas.find((c) => c.id === id);
  switch (Boolean(cinema)) {
    case false:
      return sendJson(res, 404, { error: 'Кинотеатр не найден' }, req);
    default: {
      const halls = db.halls.filter((h) => h.cinemaId === cinema.id);
      const sessions = db.sessions.filter((s) => s.cinemaId === cinema.id);
      return sendJson(res, 200, { ...cinema, halls, sessions }, req);
    }
  }
}

export async function createCinema(req, res) {
  try {
    const body = await readJson(req);
    const errors = validateCinemaBody(body);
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
          const cinema = {
            id: `cin-${crypto.randomUUID().slice(0, 8)}`,
            name: String(body.name).trim(),
            city: String(body.city).trim(),
            address: String(body.address).trim(),
            phone: String(body.phone ?? '+992 93 454 00 00').trim(),
            workingHours: String(body.workingHours ?? '09:00 — 00:00').trim(),
            description: String(body.description ?? '').trim(),
            amenities: normalizeAmenities(body.amenities),
            imageUrl: String(body.imageUrl ?? '').trim() ? String(body.imageUrl).trim() : '/posters/dune-echo.jpg',
            createdAt: new Date().toISOString()
          };
          db.cinemas.push(cinema);
          await saveCinemaDb(db);
          return { status: 201, payload: cinema };
        }
      }
    });
    return sendJson(res, result.status, result.payload, req);
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные кинотеатра' }, req);
  }
}

export async function updateCinema(req, res, id) {
  try {
    const body = await readJson(req);
    const result = await withDbLock(async (db) => {
      const { user } = getAuthUser(req, db);
      const index = db.cinemas.findIndex((c) => c.id === id);
      switch (true) {
        case !user:
          return { status: 401, payload: { error: 'Требуется авторизация' } };
        case user.role !== 'admin':
          return { status: 403, payload: { error: 'Недостаточно прав' } };
        case index === -1:
          return { status: 404, payload: { error: 'Кинотеатр не найден' } };
        default: {
          const current = db.cinemas[index];
          const updated = {
            ...current,
            name: body.name !== undefined ? String(body.name).trim() : current.name,
            city: body.city !== undefined ? String(body.city).trim() : current.city,
            address: body.address !== undefined ? String(body.address).trim() : current.address,
            phone: body.phone !== undefined ? String(body.phone).trim() : current.phone,
            workingHours: body.workingHours !== undefined ? String(body.workingHours).trim() : current.workingHours,
            description: body.description !== undefined ? String(body.description).trim() : current.description,
            amenities: body.amenities !== undefined ? normalizeAmenities(body.amenities) : current.amenities,
            imageUrl: body.imageUrl !== undefined ? String(body.imageUrl).trim() : current.imageUrl
          };
          const errors = validateCinemaBody(updated);
          switch (errors.length > 0) {
            case true:
              return { status: 400, payload: { error: errors[0], errors } };
            default: {
              db.cinemas[index] = updated;
              await saveCinemaDb(db);
              return { status: 200, payload: updated };
            }
          }
        }
      }
    });
    return sendJson(res, result.status, result.payload, req);
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные кинотеатра' }, req);
  }
}

export async function deleteCinema(req, res, id) {
  const result = await withDbLock(async (db) => {
    const { user } = getAuthUser(req, db);
    const exists = db.cinemas.some((c) => c.id === id);
    switch (true) {
      case !user:
        return { status: 401, payload: { error: 'Требуется авторизация' } };
      case user.role !== 'admin':
        return { status: 403, payload: { error: 'Недостаточно прав' } };
      case !exists:
        return { status: 404, payload: { error: 'Кинотеатр не найден' } };
      default: {
        db.cinemas = db.cinemas.filter((c) => c.id !== id);
        db.halls = db.halls.filter((h) => h.cinemaId !== id);
        db.sessions = db.sessions.filter((s) => s.cinemaId !== id);
        await saveCinemaDb(db);
        return { status: 200, payload: { message: 'Кинотеатр удалён', id } };
      }
    }
  });
  return sendJson(res, result.status, result.payload, req);
}
