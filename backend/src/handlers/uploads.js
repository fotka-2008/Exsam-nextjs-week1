import crypto from 'node:crypto';
import path from 'node:path';
import { writeFile } from 'node:fs/promises';
import { readJson, sendJson, sendStaticFile } from '../http.js';
import { ensureStorageDirectories, getUploadsDir, loadCinemaDb } from '../store.js';
import { getAuthUser } from '../auth.js';

const EXT_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif'
};

export async function uploadPoster(req, res) {
  try {
    const db = await loadCinemaDb();
    const { user } = getAuthUser(req, db);
    switch (true) {
      case !user:
        return sendJson(res, 401, { error: 'Требуется авторизация' }, req);
      case user.role !== 'admin':
        return sendJson(res, 403, { error: 'Недостаточно прав' }, req);
      default:
        break;
    }

    const body = await readJson(req);
    const dataUrl = String(body.dataUrl ?? '');
    const match = dataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);

    switch (Boolean(match)) {
      case false:
        return sendJson(res, 400, { error: 'Ожидается изображение в формате base64 data URL' }, req);
      default: {
        const mime = match[1].toLowerCase();
        const ext = EXT_BY_MIME[mime];
        switch (Boolean(ext)) {
          case false:
            return sendJson(res, 400, { error: 'Поддерживаются только PNG, JPG, WEBP и GIF' }, req);
          default: {
            const buffer = Buffer.from(match[2], 'base64');
            switch (buffer.length > 5 * 1024 * 1024) {
              case true:
                return sendJson(res, 413, { error: 'Максимальный размер постера — 5 МБ' }, req);
              default: {
                await ensureStorageDirectories();
                const fileName = `poster-${Date.now()}-${crypto.randomUUID().slice(0, 6)}${ext}`;
                const targetPath = path.join(getUploadsDir(), fileName);
                await writeFile(targetPath, buffer);
                const publicUrl = `http://localhost:${process.env.PORT ?? 3010}/uploads/${fileName}`;
                return sendJson(res, 201, { url: publicUrl, fileName }, req);
              }
            }
          }
        }
      }
    }
  } catch {
    return sendJson(res, 400, { error: 'Ошибка загрузки изображения' }, req);
  }
}

export async function serveUploadedFile(req, res, rawName) {
  const safeName = path.basename(String(rawName ?? ''));
  const targetPath = path.join(getUploadsDir(), safeName);
  return sendStaticFile(res, targetPath, req);
}
