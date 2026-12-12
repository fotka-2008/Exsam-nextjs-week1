import crypto from 'node:crypto';
import { readJson, sendJson } from '../http.js';
import { loadCinemaDb, saveCinemaDb, withDbLock } from '../store.js';
import { getAuthUser } from '../auth.js';
import { validateHallBody } from '../validation.js';

function normalizeNumberArray(input, maxVal) {
  const list = Array.isArray(input)
    ? input
    : typeof input === 'string'
      ? input.split(',')
      : [];
  return [...new Set(
    list
      .map((item) => Number(String(item).trim()))
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= maxVal)
  )].sort((a, b) => a - b);
}

export async function listHalls(req, res, url) {
  const db = await loadCinemaDb();
  const cinemaId = String(url.searchParams.get('cinemaId') ?? '').trim();
  const halls = db.halls
    .filter((hall) => (cinemaId ? hall.cinemaId === cinemaId : true))
    .map((hall) => ({
      ...hall,
      totalSeats: hall.rows * hall.seatsPerRow,
      cinema: db.cinemas.find((c) => c.id === hall.cinemaId) ?? null
    }));
  return sendJson(res, 200, halls, req);
}

export async function getHall(req, res, id) {
  const db = await loadCinemaDb();
  const hall = db.halls.find((h) => h.id === id);
  switch (Boolean(hall)) {
    case false:
      return sendJson(res, 404, { error: 'Зал не найден' }, req);
    default:
      return sendJson(res, 200, {
        ...hall,
        totalSeats: hall.rows * hall.seatsPerRow,
        cinema: db.cinemas.find((c) => c.id === hall.cinemaId) ?? null
      }, req);
  }
}

export async function createHall(req, res) {
  try {
    const body = await readJson(req);
    const errors = validateHallBody(body);
    switch (errors.length > 0) {
      case true:
        return sendJson(res, 400, { error: errors[0], errors }, req);
      default:
        break;
    }

    const result = await withDbLock(async (db) => {
      const { user } = getAuthUser(req, db);
      const cinemaExists = db.cinemas.some((c) => c.id === body.cinemaId);
      switch (true) {
        case !user:
          return { status: 401, payload: { error: 'Требуется авторизация' } };
        case user.role !== 'admin':
          return { status: 403, payload: { error: 'Недостаточно прав' } };
        case !cinemaExists:
          return { status: 404, payload: { error: 'Выбранный кинотеатр не найден' } };
        default: {
          const rows = Number(body.rows);
          const seatsPerRow = Number(body.seatsPerRow);
          const hall = {
            id: `hall-${crypto.randomUUID().slice(0, 8)}`,
            cinemaId: String(body.cinemaId).trim(),
            name: String(body.name).trim(),
            format: String(body.format ?? '2D Digital').trim(),
            rows,
            seatsPerRow,
            vipRows: normalizeNumberArray(body.vipRows ?? [rows], rows),
            aisleAfterSeats: normalizeNumberArray(body.aisleAfterSeats ?? [], seatsPerRow - 1),
            createdAt: new Date().toISOString()
          };
          db.halls.push(hall);
          await saveCinemaDb(db);
          return { status: 201, payload: hall };
        }
      }
    });
    return sendJson(res, result.status, result.payload, req);
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные зала' }, req);
  }
}

export async function updateHall(req, res, id) {
  try {
    const body = await readJson(req);
    const result = await withDbLock(async (db) => {
      const { user } = getAuthUser(req, db);
      const index = db.halls.findIndex((h) => h.id === id);
      switch (true) {
        case !user:
          return { status: 401, payload: { error: 'Требуется авторизация' } };
        case user.role !== 'admin':
          return { status: 403, payload: { error: 'Недостаточно прав' } };
        case index === -1:
          return { status: 404, payload: { error: 'Зал не найден' } };
        default: {
          const current = db.halls[index];
          const rows = body.rows !== undefined ? Number(body.rows) : current.rows;
          const seatsPerRow = body.seatsPerRow !== undefined ? Number(body.seatsPerRow) : current.seatsPerRow;
          const updated = {
            ...current,
            cinemaId: body.cinemaId !== undefined ? String(body.cinemaId).trim() : current.cinemaId,
            name: body.name !== undefined ? String(body.name).trim() : current.name,
            format: body.format !== undefined ? String(body.format).trim() : current.format,
            rows,
            seatsPerRow,
            vipRows: body.vipRows !== undefined ? normalizeNumberArray(body.vipRows, rows) : current.vipRows,
            aisleAfterSeats: body.aisleAfterSeats !== undefined
              ? normalizeNumberArray(body.aisleAfterSeats, seatsPerRow - 1)
              : current.aisleAfterSeats
          };
          const errors = validateHallBody(updated);
          switch (errors.length > 0) {
            case true:
              return { status: 400, payload: { error: errors[0], errors } };
            default: {
              db.halls[index] = updated;
              await saveCinemaDb(db);
              return { status: 200, payload: updated };
            }
          }
        }
      }
    });
    return sendJson(res, result.status, result.payload, req);
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные зала' }, req);
  }
}

export async function deleteHall(req, res, id) {
  const result = await withDbLock(async (db) => {
    const { user } = getAuthUser(req, db);
    const exists = db.halls.some((h) => h.id === id);
    switch (true) {
      case !user:
        return { status: 401, payload: { error: 'Требуется авторизация' } };
      case user.role !== 'admin':
        return { status: 403, payload: { error: 'Недостаточно прав' } };
      case !exists:
        return { status: 404, payload: { error: 'Зал не найден' } };
      default: {
        db.halls = db.halls.filter((h) => h.id !== id);
        db.sessions = db.sessions.filter((s) => s.hallId !== id);
        await saveCinemaDb(db);
        return { status: 200, payload: { message: 'Зал удалён', id } };
      }
    }
  });
  return sendJson(res, result.status, result.payload, req);
}
