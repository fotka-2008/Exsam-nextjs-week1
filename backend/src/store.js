import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInitialCinemaData } from './seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const NOTES_FILE = path.join(ROOT_DIR, 'notes.json');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const CINEMA_FILE = path.join(DATA_DIR, 'cinema.json');

let mutationQueue = Promise.resolve();

export function getUploadsDir() {
  return UPLOADS_DIR;
}

export async function ensureStorageDirectories() {
  await mkdir(DATA_DIR, { recursive: true });
  await mkdir(UPLOADS_DIR, { recursive: true });
}

export async function loadNotes() {
  try {
    return JSON.parse(await readFile(NOTES_FILE, 'utf8'));
  } catch (err) {
    switch (err?.code) {
      case 'ENOENT':
        return [];
      default:
        throw err;
    }
  }
}

export const saveNotes = (notes) =>
  writeFile(NOTES_FILE, JSON.stringify(notes, null, 2), 'utf8');  

async function writeAtomicJson(targetPath, data) {
  await ensureStorageDirectories();
  const tempPath = `${targetPath}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`;
  await writeFile(tempPath, JSON.stringify(data, null, 2), 'utf8');
  await rename(tempPath, targetPath);
}

export async function loadCinemaDb() {
  await ensureStorageDirectories();
  try {
    const raw = await readFile(CINEMA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    switch (err?.code) {
      case 'ENOENT': {
        const initial = createInitialCinemaData();
        await writeAtomicJson(CINEMA_FILE, initial);
        return initial;
      }
      default:
        throw err;
    }
  }
}

export async function saveCinemaDb(db) {
  await writeAtomicJson(CINEMA_FILE, db);
}

export function withDbLock(task) {
  const next = mutationQueue.then(async () => {
    const db = await loadCinemaDb();
    return task(db);
  });
  mutationQueue = next.catch(() => undefined);
  return next;
}

