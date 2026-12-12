import crypto from 'node:crypto';
import { readJson, sendJson } from '../http.js';
import { loadCinemaDb, saveCinemaDb, withDbLock } from '../store.js';
import {
  createToken,
  getAuthUser,
  hashPassword,
  revokeToken,
  sanitizeUser,
  verifyPassword
} from '../auth.js';
import {
  validateLoginBody,
  validateProfileBody,
  validateRegisterBody
} from '../validation.js';

export async function handleRegister(req, res) {
  try {
    const body = await readJson(req);
    const errors = validateRegisterBody(body);
    switch (errors.length > 0) {
      case true:
        return sendJson(res, 400, { error: errors[0], errors }, req);
      default:
        break;
    }

    const email = String(body.email).trim().toLowerCase();
    const result = await withDbLock(async (db) => {
      const exists = db.users.some((u) => u.email.toLowerCase() === email);
      switch (exists) {
        case true:
          return { status: 409, payload: { error: 'Пользователь с таким email уже существует' } };
        default: {
          const newUser = {
            id: `usr-${crypto.randomUUID().slice(0, 8)}`,
            name: String(body.name).trim(),
            email,
            phone: String(body.phone ?? '').trim(),
            passwordHash: hashPassword(String(body.password)),
            role: 'user',
            status: 'active',
            avatar: '',
            createdAt: new Date().toISOString()
          };
          db.users.push(newUser);
          await saveCinemaDb(db);
          const token = createToken(newUser);
          return { status: 201, payload: { user: sanitizeUser(newUser), token } };
        }
      }
    });
    return sendJson(res, result.status, result.payload, req);
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные запроса' }, req);
  }
}

export async function handleLogin(req, res, requiredRole) {
  try {
    const body = await readJson(req);
    const errors = validateLoginBody(body);
    switch (errors.length > 0) {
      case true:
        return sendJson(res, 400, { error: errors[0], errors }, req);
      default:
        break;
    }

    const db = await loadCinemaDb();
    const email = String(body.email).trim().toLowerCase();
    const user = db.users.find((item) => item.email.toLowerCase() === email);
    const passwordOk = user ? verifyPassword(String(body.password), user.passwordHash) : false;

    switch (true) {
      case !user:
      case !passwordOk:
        return sendJson(res, 401, { error: 'Неверный email или пароль' }, req);
      case user.status !== 'active':
        return sendJson(res, 403, { error: 'Ваш аккаунт заблокирован администратором' }, req);
      case Boolean(requiredRole) && user.role !== requiredRole:
        return sendJson(res, 403, { error: 'Доступ разрешён только администраторам' }, req);
      default: {
        const token = createToken(user);
        return sendJson(res, 200, { user: sanitizeUser(user), token }, req);
      }
    }
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные запроса' }, req);
  }
}

export async function handleLogout(req, res) {
  const db = await loadCinemaDb();
  const { token } = getAuthUser(req, db);
  revokeToken(token);
  return sendJson(res, 200, { message: 'Вы успешно вышли из системы' }, req);
}

export async function handleMe(req, res) {
  const db = await loadCinemaDb();
  const { user } = getAuthUser(req, db);
  switch (Boolean(user)) {
    case false:
      return sendJson(res, 401, { error: 'Требуется авторизация' }, req);
    default: {
      const bookingsCount = db.bookings.filter((b) => b.userId === user.id).length;
      return sendJson(res, 200, { user: sanitizeUser(user), bookingsCount }, req);
    }
  }
}

export async function handleUpdateProfile(req, res) {
  try {
    const body = await readJson(req);
    const errors = validateProfileBody(body);
    switch (errors.length > 0) {
      case true:
        return sendJson(res, 400, { error: errors[0], errors }, req);
      default:
        break;
    }

    const result = await withDbLock(async (db) => {
      const { user } = getAuthUser(req, db);
      switch (Boolean(user)) {
        case false:
          return { status: 401, payload: { error: 'Требуется авторизация' } };
        default: {
          user.name = String(body.name).trim();
          user.phone = String(body.phone ?? user.phone ?? '').trim();
          const newPass = String(body.newPassword ?? '').trim();
          switch (true) {
            case newPass.length > 0 && newPass.length < 6:
              return { status: 400, payload: { error: 'Новый пароль должен быть не короче 6 символов' } };
            case newPass.length >= 6:
              user.passwordHash = hashPassword(newPass);
              break;
            default:
              break;
          }
          await saveCinemaDb(db);
          return { status: 200, payload: { user: sanitizeUser(user) } };
        }
      }
    });
    return sendJson(res, result.status, result.payload, req);
  } catch {
    return sendJson(res, 400, { error: 'Некорректные данные профиля' }, req);
  }
}
