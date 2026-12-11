// SIMULATED SERVER: the same routes as your Week 66 Python API, running inside the sandbox.
// codelab.mockServer.route(method, path, handler) answers fetch() calls to https://api.example.com/...
// (On a computer, these routes would be Flask functions and the front-end code would not change.)
const db = {
  notes: [
    { id: 1, title: 'Plan science project', tag: 'school' },
    { id: 2, title: 'Buy a birthday card', tag: 'home' },
    { id: 3, title: 'Ideas for the quiz app', tag: 'coding' },
  ],
  nextId: 4,
};

// GET /api/notes?search=…&sort=title|id
codelab.mockServer.route('GET', '/api/notes', (req) => {
  const term = (req.query.search || '').toLowerCase();
  let list = db.notes.filter((n) => !term || `${n.title} ${n.tag}`.toLowerCase().includes(term));
  if (req.query.sort === 'title') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  return { status: 200, body: list };
});

// POST /api/notes  { title, tag }
codelab.mockServer.route('POST', '/api/notes', (req) => {
  const title = String((req.body && req.body.title) || '').trim();
  if (!title) return { status: 400, body: { error: 'title is required' } };
  if (title.length > 80) return { status: 400, body: { error: 'title must be 80 characters or fewer' } };
  const note = { id: db.nextId++, title, tag: String(req.body.tag || '').trim().slice(0, 20) };
  db.notes.push(note);
  return { status: 201, body: note };
});

// DELETE /api/notes/:id
codelab.mockServer.route('DELETE', '/api/notes/:id', (req) => {
  const before = db.notes.length;
  db.notes = db.notes.filter((n) => String(n.id) !== req.params.id);
  return db.notes.length < before ? { status: 204 } : { status: 404, body: { error: `note ${req.params.id} not found` } };
});

// GET /api/stats
codelab.mockServer.route('GET', '/api/stats', () => {
  const tags = {};
  db.notes.forEach((n) => n.tag && (tags[n.tag] = (tags[n.tag] || 0) + 1));
  const longest = db.notes.reduce((a, n) => (n.title.length > a.length ? n.title : a), '');
  return { status: 200, body: { count: db.notes.length, longest, tags } };
});
