import { sendJson, readJson } from './http.js';
import { loadNotes, saveNotes } from './store.js';

export async function listNotes(req, res) {
  const notes = await loadNotes();
  return sendJson(res, 200, notes, req);
}

export async function getNote(req, res, url, id) {
  const note = (await loadNotes()).find((n) => n.id === id);
  switch (Boolean(note)) {
    case false:
      return sendJson(res, 404, { error: 'Note not found' }, req);
    default:
      return sendJson(res, 200, note, req);
  }
}

export async function createNote(req, res) {
  const body = await readJson(req);
  const notes = await loadNotes();
  const note = {
    id: String(Date.now()),
    title: String(body.title ?? '').trim(),
    done: false
  };
  notes.push(note);
  await saveNotes(notes);
  return sendJson(res, 201, note, req);
}
