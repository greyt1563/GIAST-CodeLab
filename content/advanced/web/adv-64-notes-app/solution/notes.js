// notes.js: data + CRUD + storage (no DOM code).
const NOTES_KEY = 'notes-app:v1';

function validNote(n) {
  return n && typeof n.id === 'number' && typeof n.title === 'string' && typeof n.body === 'string' && Array.isArray(n.tags) && typeof n.updated === 'string';
}

function validateBackup(data) {
  if (!data || data.version !== 1 || !Array.isArray(data.notes)) return 'Expected { "version": 1, "notes": [ … ] }.';
  const bad = data.notes.findIndex((n) => !validNote(n));
  return bad >= 0 ? `Note ${bad + 1} is missing id, title, body, tags or updated.` : '';
}

function loadNotes() {
  try {
    const data = JSON.parse(localStorage.getItem(NOTES_KEY));
    return data && !validateBackup(data) ? data.notes : [];
  } catch {
    return [];
  }
}
function saveNotes(notes) {
  localStorage.setItem(NOTES_KEY, JSON.stringify({ version: 1, notes }));
}

function parseTags(text) {
  return [...new Set(text.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 8);
}

const now = () => new Date().toISOString();

function createNote(notes, { title, body, tags }) {
  const id = Math.max(0, ...notes.map((n) => n.id)) + 1;
  return [...notes, { id, title, body, tags, pinned: false, updated: now() }];
}
function updateNote(notes, id, fields) {
  return notes.map((n) => (n.id === id ? { ...n, ...fields, id, updated: now() } : n));
}
function deleteNote(notes, id) {
  return notes.filter((n) => n.id !== id);
}
function togglePin(notes, id) {
  return notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)); // pinning is not an edit
}

function searchNotes(notes, term, sortBy) {
  const t = term.trim().toLowerCase();
  const found = t ? notes.filter((n) => `${n.title} ${n.body} ${n.tags.join(' ')}`.toLowerCase().includes(t)) : notes;
  const compare = sortBy === 'title' ? (a, b) => a.title.localeCompare(b.title) : (a, b) => b.updated.localeCompare(a.updated);
  // Pinned notes always come first.
  return [...found].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || compare(a, b));
}
