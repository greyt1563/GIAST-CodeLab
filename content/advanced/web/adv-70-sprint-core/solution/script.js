// ---------- data ----------
const KEY = 'reading-log:v1';
const EMPTY = { version: 1, books: [], filter: 'all' };

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return data && data.version === 1 && Array.isArray(data.books) ? { ...EMPTY, ...data } : EMPTY;
  } catch {
    return EMPTY;
  }
}
let state = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(state));

// ---------- logic (no DOM) ----------
function validate(title, pagesText) {
  const pages = Number(pagesText);
  if (!title) return 'Enter the book title.';
  if (state.books.some((b) => b.title.toLowerCase() === title.toLowerCase())) return `“${title}” is already in your log.`;
  if (pagesText === '' || !Number.isInteger(pages)) return 'Enter the number of pages as a whole number.';
  if (pages < 1 || pages > 5000) return 'Pages must be between 1 and 5000.';
  return '';
}
function addBook(title, pages) {
  const id = Math.max(0, ...state.books.map((b) => b.id)) + 1;
  const book = { id, title, pages, status: 'reading', added: new Date().toISOString().slice(0, 10) };
  state = { ...state, books: [...state.books, book] };
}
function toggleFinished(id) {
  state = { ...state, books: state.books.map((b) => (b.id === id ? { ...b, status: b.status === 'finished' ? 'reading' : 'finished' } : b)) };
}
function removeBook(id) {
  state = { ...state, books: state.books.filter((b) => b.id !== id) };
}
function visibleBooks() {
  return state.filter === 'all' ? state.books : state.books.filter((b) => b.status === state.filter);
}
function totals() {
  const finished = state.books.filter((b) => b.status === 'finished');
  return { finished: finished.length, pages: finished.reduce((s, b) => s + b.pages, 0) };
}

// ---------- interface ----------
function button(text, label, onClick, pressed) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = pressed ? '' : 'secondary';
  b.textContent = text;
  if (label) b.setAttribute('aria-label', label);
  if (pressed !== undefined) b.setAttribute('aria-pressed', String(pressed));
  b.addEventListener('click', onClick);
  return b;
}

function render() {
  const t = totals();
  document.querySelector('#summary').textContent = `${t.finished} book${t.finished === 1 ? '' : 's'} finished · ${t.pages} pages read · ${state.books.length} in your log`;

  document.querySelector('#filters').replaceChildren(
    ...[['all', 'All'], ['reading', 'Reading'], ['finished', 'Finished']].map(([value, text]) =>
      button(text, null, () => {
        state = { ...state, filter: value };
        save();
        render();
      }, state.filter === value),
    ),
  );

  const list = document.querySelector('#list');
  const shown = visibleBooks();
  list.replaceChildren(
    ...shown.map((book) => {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.className = book.status === 'finished' ? 'grow done' : 'grow';
      span.textContent = `${book.title} · ${book.pages} pages`;
      const finish = button(book.status === 'finished' ? 'Read again' : 'Finished ✓', `Mark ${book.title} as ${book.status === 'finished' ? 'reading' : 'finished'}`, () => {
        toggleFinished(book.id);
        save();
        render();
      });
      const del = button('Remove', `Remove ${book.title}`, () => {
        if (!confirm(`Remove “${book.title}” from your log?`)) return;
        removeBook(book.id);
        save();
        render();
      });
      li.append(span, finish, del);
      return li;
    }),
  );
  if (!shown.length) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = state.books.length ? 'No books in this view.' : 'Your log is empty: add the book you are reading now.';
    list.append(li);
  }
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const title = document.querySelector('#title').value.trim();
  const pagesText = document.querySelector('#pages').value;
  const error = validate(title, pagesText);
  document.querySelector('#error').textContent = error;
  if (error) return;
  addBook(title, Number(pagesText));
  save();
  render();
  event.target.reset();
});

render();
