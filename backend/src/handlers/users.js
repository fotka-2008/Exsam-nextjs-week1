import { readJson, sendJson } from '../http.js';
import { loadCinemaDb, saveCinemaDb, withDbLock } from '../store.js';
import { getAuthUser, sanitizeUser } from '../auth.js';

export async function listAdminUsers(req, res, url) {
  const db = await loadCinemaDb();
  const { user } = getAuthUser(req, db);
  switch (true) {
    case !user:
      return sendJson(res, 401, { error: 'Требуется авторизация' }, req);
    case user.role !== 'admin':
      return sendJson(res, 403, { error: 'Недостаточно прав' }, req);
    default: {
      const search = String(url.searchParams.get('search') ?? '').trim().toLowerCase();
      const users = db.users
        .filter((item) => (!search
          ? true
          : [
              item.name.toLowerCase().includes(search),
              item.email.toLowerCase().includes(search),
              String(item.phone ?? '').toLowerCase().includes(search)
            ].some(Boolean)))
        .map((item) => {
          const userBookings = db.bookings
            .filter((b) => b.userId === item.id ? true : b.customerEmail.toLowerCase() === item.email.toLowerCase())
            .map((b) => ({
              id: b.id,
              bookingCode: b.bookingCode,
              date: b.date,
              time: b.time,
              totalPrice: b.totalPrice,
              status: b.status,
              seatsCount: b.seats.length,
              movieTitle: db.movies.find((m) => m.id === b.movieId)?.title ?? 'Фильм'
            }));
          const totalSpent = userBookings
            .filter((b) => b.status !== 'cancelled')
            .reduce((sum, b) => sum + b.totalPrice, 0);
          return {
            ...sanitizeUser(item),
            bookingsCount: userBookings.length,
            totalSpent,
            bookings: userBookings
          };
        });
      return sendJson(res, 200, users, req);
    }
  }
}

export async function updateUserStatus(req, res, id) {
  try {
    const body = await readJson(req);
    const nextStatus = String(body.status ?? '').trim().toLowerCase();
    const valid = ['active', 'blocked'].includes(nextStatus);

    const result = await withDbLock(async (db) => {
      const { user } = getAuthUser(req, db);
      const target = db.users.find((u) => u.id === id);
      switch (true) {
        case !user:
          return { status: 401, payload: { error: 'Требуется авторизация' } };
        case user.role !== 'admin':
          return { status: 403, payload: { error: 'Недостаточно прав' } };
        case !valid:
          return { status: 400, payload: { error: 'Недопустимый статус пользователя' } };
        case !target:
          return { status: 404, payload: { error: 'Пользователь не найден' } };
        case target.id === user.id:
          return { status: 400, payload: { error: 'Нельзя заблокировать собственный аккаунт' } };
        default: {
          target.status = nextStatus;
          await saveCinemaDb(db);
          return { status: 200, payload: sanitizeUser(target) };
        }
      }
    });
    return sendJson(res, result.status, result.payload, req);
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные статуса пользователя' }, req);
  }
}

export async function listLegacyUsers(req, res, url) {
  const db = await loadCinemaDb();
  const search = String(url.searchParams.get('search') ?? '').toLowerCase();
  const list = (db.legacyUsers ?? []).filter((user) =>
    user.name.toLowerCase().includes(search)
  );
  return sendJson(res, 200, list, req);
}

export async function createLegacyUser(req, res) {
  try {
    const body = await readJson(req);
    const name = String(body.name ?? '').trim();
    switch (Boolean(name)) {
      case false:
        return sendJson(res, 400, { message: 'Name required' }, req);
      default: {
        const created = await withDbLock(async (db) => {
          const newUser = { id: Date.now(), name };
          const current = db.legacyUsers ?? [];
          db.legacyUsers = [...current, newUser];
          await saveCinemaDb(db);
          return newUser;
        });
        return sendJson(res, 201, created, req);
      }
    }
  } catch {
    return sendJson(res, 400, { message: 'Invalid JSON' }, req);
  }
}

export async function updateLegacyUser(req, res, rawId) {
  try {
    const id = Number(rawId);
    const body = await readJson(req);
    const name = String(body.name ?? '').trim();
    switch (Boolean(name)) {
      case false:
        return sendJson(res, 400, { message: 'Name required' }, req);
      default: {
        const result = await withDbLock(async (db) => {
          const list = db.legacyUsers ?? [];
          const found = list.find((u) => u.id === id);
          switch (Boolean(found)) {
            case false:
              return { status: 404, payload: { message: 'User not found' } };
            default: {
              found.name = name;
              await saveCinemaDb(db);
              return { status: 200, payload: found };
            }
          }
        });
        return sendJson(res, result.status, result.payload, req);
      }
    }
  } catch {
    return sendJson(res, 400, { message: 'Invalid JSON' }, req);
  }
}

export async function deleteLegacyUser(req, res, rawId) {
  const id = Number(rawId);
  const result = await withDbLock(async (db) => {
    const list = db.legacyUsers ?? [];
    const exists = list.some((u) => u.id === id);
    switch (exists) {
      case false:
        return { status: 404, payload: { message: 'User not found' } };
      default: {
        db.legacyUsers = list.filter((u) => u.id !== id);
        await saveCinemaDb(db);
        return { status: 200, payload: { message: 'User deleted' } };
      }
    }
  });
  return sendJson(res, result.status, result.payload, req);
}
