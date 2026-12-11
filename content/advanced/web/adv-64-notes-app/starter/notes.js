// notes.js: data + CRUD + storage (no DOM code).
const NOTES_KEY = 'notes-app:v1';

function loadNotes() {
  try {
    const data = JSON.parse(localStorage.getItem(NOTES_KEY));
    return data && data.version === 1 && Array.isArray(data.notes) ? data.notes : [];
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

function createNote(notes, { title, body, tags }) {
  const id = Math.max(0, ...notes.map((n) => n.id)) + 1;
  return [...notes, { id, title, body, tags, pinned: false, updated: new Date().toISOString() }];
}

// TODO 1: updateNote(notes, id, fields) – also set updated to now.
// TODO 2: deleteNote(notes, id).
// TODO 3 (improve): togglePin(notes, id).

function searchNotes(notes, term, sortBy) {
  const t = term.trim().toLowerCase();
  const found = t ? notes.filter((n) => `${n.title} ${n.body} ${n.tags.join(' ')}`.toLowerCase().includes(t)) : notes;
  const compare = sortBy === 'title' ? (a, b) => a.title.localeCompare(b.title) : (a, b) => b.updated.localeCompare(a.updated);
  return [...found].sort(compare);
}
