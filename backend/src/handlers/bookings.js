import crypto from 'node:crypto';
import { readJson, sendJson } from '../http.js';
import { loadCinemaDb, saveCinemaDb, withDbLock } from '../store.js';
import { getAuthUser } from '../auth.js';
import { validateBookingBody } from '../validation.js';
import { getOccupiedSeatsForSession } from './sessions.js';

function enrichBooking(db, booking) {
  const movie = db.movies.find((m) => m.id === booking.movieId) ?? null;
  const cinema = db.cinemas.find((c) => c.id === booking.cinemaId) ?? null;
  const hall = db.halls.find((h) => h.id === booking.hallId) ?? null;
  const session = db.sessions.find((s) => s.id === booking.sessionId) ?? null;
  return { ...booking, movie, cinema, hall, session };
}

function parseSeatInput(item, hall, session) {
  const row = Number(item.row);
  const seat = Number(item.seat);
  const validBounds = Number.isInteger(row)
    && Number.isInteger(seat)
    && row >= 1
    && row <= hall.rows
    && seat >= 1
    && seat <= hall.seatsPerRow;

  switch (validBounds) {
    case false:
      return null;
    default: {
      const isVip = (hall.vipRows ?? []).includes(row);
      return {
        seatId: `R${row}-S${seat}`,
        row,
        seat,
        type: isVip ? 'vip' : 'standard',
        price: isVip ? session.vipPrice : session.price
      };
    }
  }
}

export async function createBooking(req, res) {
  try {
    const body = await readJson(req);
    const errors = validateBookingBody(body);
    switch (errors.length > 0) {
      case true:
        return sendJson(res, 400, { error: errors[0], errors }, req);
      default:
        break;
    }

    const result = await withDbLock(async (db) => {
      const { user } = getAuthUser(req, db);
      const session = db.sessions.find((s) => s.id === body.sessionId);
      const hall = session ? db.halls.find((h) => h.id === session.hallId) : null;

      switch (true) {
        case !session:
          return { status: 404, payload: { error: 'Сеанс не найден' } };
        case !hall:
          return { status: 404, payload: { error: 'Зал для выбранного сеанса не найден' } };
        default: {
          const parsedSeats = body.seats.map((seat) => parseSeatInput(seat, hall, session));
          const hasInvalidSeat = parsedSeats.some((s) => !s);
          const uniqueMap = new Map();
          parsedSeats.forEach((s) => {
            s && uniqueMap.set(s.seatId, s);
          });
          const uniqueSeats = [...uniqueMap.values()];
          const occupied = new Set(getOccupiedSeatsForSession(db, session.id));
          const conflictingSeats = uniqueSeats
            .filter((s) => occupied.has(s.seatId))
            .map((s) => s.seatId);

          switch (true) {
            case hasInvalidSeat:
              return { status: 400, payload: { error: 'Выбраны несуществующие места в схеме зала' } };
            case uniqueSeats.length === 0:
              return { status: 400, payload: { error: 'Выберите хотя бы одно место' } };
            case conflictingSeats.length > 0:
              return {
                status: 409,
                payload: {
                  error: 'Некоторые из выбранных мест уже заняты. Обновите схему зала.',
                  conflictingSeats
                }
              };
            default: {
              const totalPrice = uniqueSeats.reduce((sum, s) => sum + s.price, 0);
              const codeNum = String(Math.floor(100000 + Math.random() * 900000));
              const booking = {
                id: `bk-${crypto.randomUUID().slice(0, 8)}`,
                bookingCode: `KLX-${codeNum}`,
                userId: user ? user.id : null,
                customerName: String(body.customerName).trim(),
                customerEmail: String(body.customerEmail).trim().toLowerCase(),
                customerPhone: String(body.customerPhone).trim(),
                sessionId: session.id,
                movieId: session.movieId,
                cinemaId: session.cinemaId,
                hallId: session.hallId,
                date: session.date,
                time: session.time,
                seats: uniqueSeats,
                totalPrice,
                status: 'confirmed',
                createdAt: new Date().toISOString()
              };
              db.bookings.unshift(booking);
              await saveCinemaDb(db);
              return { status: 201, payload: enrichBooking(db, booking) };
            }
          }
        }
      }
    });
    return sendJson(res, result.status, result.payload, req);
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные бронирования' }, req);
  }
}

export async function listMyBookings(req, res) {
  const db = await loadCinemaDb();
  const { user } = getAuthUser(req, db);
  switch (Boolean(user)) {
    case false:
      return sendJson(res, 401, { error: 'Требуется авторизация' }, req);
    default: {
      const bookings = db.bookings
        .filter((b) => b.userId === user.id ? true : b.customerEmail.toLowerCase() === user.email.toLowerCase())
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
        .map((b) => enrichBooking(db, b));
      return sendJson(res, 200, bookings, req);
    }
  }
}

export async function listAllBookings(req, res, url) {
  const db = await loadCinemaDb();
  const { user } = getAuthUser(req, db);
  switch (true) {
    case !user:
      return sendJson(res, 401, { error: 'Требуется авторизация' }, req);
    case user.role !== 'admin':
      return sendJson(res, 403, { error: 'Недостаточно прав' }, req);
    default: {
      const search = String(url.searchParams.get('search') ?? '').trim().toLowerCase();
      const status = String(url.searchParams.get('status') ?? '').trim().toLowerCase();
      const list = db.bookings
        .map((b) => enrichBooking(db, b))
        .filter((b) => {
          const matchesStatus = !status ? true : b.status.toLowerCase() === status;
          const matchesSearch = !search
            ? true
            : [
                b.bookingCode.toLowerCase().includes(search),
                b.customerName.toLowerCase().includes(search),
                b.customerEmail.toLowerCase().includes(search),
                b.customerPhone.toLowerCase().includes(search),
                String(b.movie?.title ?? '').toLowerCase().includes(search)
              ].some(Boolean);
          return matchesStatus && matchesSearch;
        })
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      return sendJson(res, 200, list, req);
    }
  }
}

export async function getBooking(req, res, id) {
  const db = await loadCinemaDb();
  const booking = db.bookings.find((b) => b.id === id ? true : b.bookingCode === id);
  switch (Boolean(booking)) {
    case false:
      return sendJson(res, 404, { error: 'Бронирование не найдено' }, req);
    default:
      return sendJson(res, 200, enrichBooking(db, booking), req);
  }
}

export async function cancelBooking(req, res, id) {
  const result = await withDbLock(async (db) => {
    const { user } = getAuthUser(req, db);
    const index = db.bookings.findIndex((b) => b.id === id);
    const booking = index === -1 ? null : db.bookings[index];
    const isOwner = Boolean(user && booking)
      && [
        booking?.userId === user?.id,
        booking?.customerEmail?.toLowerCase() === user?.email?.toLowerCase(),
        user?.role === 'admin'
      ].some(Boolean);

    switch (true) {
      case !user:
        return { status: 401, payload: { error: 'Требуется авторизация' } };
      case !booking:
        return { status: 404, payload: { error: 'Бронирование не найдено' } };
      case !isOwner:
        return { status: 403, payload: { error: 'Вы не можете отменить чужое бронирование' } };
      case booking.status === 'cancelled':
        return { status: 400, payload: { error: 'Бронирование уже отменено' } };
      default: {
        booking.status = 'cancelled';
        booking.cancelledAt = new Date().toISOString();
        await saveCinemaDb(db);
        return { status: 200, payload: enrichBooking(db, booking) };
      }
    }
  });
  return sendJson(res, result.status, result.payload, req);
}

export async function updateBookingStatus(req, res, id) {
  try {
    const body = await readJson(req);
    const allowed = ['confirmed', 'pending', 'cancelled', 'completed'];
    const nextStatus = String(body.status ?? '').trim().toLowerCase();

    const result = await withDbLock(async (db) => {
      const { user } = getAuthUser(req, db);
      const booking = db.bookings.find((b) => b.id === id);
      switch (true) {
        case !user:
          return { status: 401, payload: { error: 'Требуется авторизация' } };
        case user.role !== 'admin':
          return { status: 403, payload: { error: 'Недостаточно прав' } };
        case !booking:
          return { status: 404, payload: { error: 'Бронирование не найдено' } };
        case !allowed.includes(nextStatus):
          return { status: 400, payload: { error: 'Недопустимый статус бронирования' } };
        default: {
          booking.status = nextStatus;
          await saveCinemaDb(db);
          return { status: 200, payload: enrichBooking(db, booking) };
        }
      }
    });
    return sendJson(res, result.status, result.payload, req);
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные статуса' }, req);
  }
}
