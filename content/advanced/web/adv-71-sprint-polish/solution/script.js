// ---------- data ----------
const KEY = 'reading-log:v1';
const EMPTY = { version: 1, books: [], filter: 'all', goal: 2000, dark: false };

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
function rateBook(id, stars) {
  state = { ...state, books: state.books.map((b) => (b.id === id ? { ...b, rating: stars } : b)) };
}
function validBackup(data) {
  return data && data.version === 1 && Array.isArray(data.books) && data.books.every((b) => b && typeof b.id === 'number' && typeof b.title === 'string' && Number.isInteger(b.pages) && ['reading', 'finished'].includes(b.status));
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
  const pct = Math.min(100, Math.round((t.pages / state.goal) * 100));
  document.querySelector('#summary').textContent = `${t.finished} book${t.finished === 1 ? '' : 's'} finished · ${t.pages} of ${state.goal} pages (${pct}%)${pct >= 100 ? ' 🎉 Goal reached!' : ''}`;
  document.querySelector('#goal-bar').style.width = `${pct}%`;
  document.querySelector('#goal').value = state.goal;
  document.body.classList.toggle('dark', state.dark);
  const theme = document.querySelector('#theme');
  theme.setAttribute('aria-pressed', String(state.dark));
  theme.textContent = state.dark ? '☀️ Light' : '🌙 Dark';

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
      const rate = document.createElement('select');
      rate.setAttribute('aria-label', `Rating for ${book.title}`);
      ['–', '★', '★★', '★★★', '★★★★', '★★★★★'].forEach((label, n) => {
        const o = document.createElement('option');
        o.value = n;
        o.textContent = label;
        o.selected = (book.rating || 0) === n;
        rate.append(o);
      });
      rate.addEventListener('change', () => {
        rateBook(book.id, Number(rate.value));
        save();
      });
      li.append(span, rate, finish, del);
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

document.querySelector('#goal').addEventListener('change', (e) => {
  const goal = Number(e.target.value);
  if (Number.isInteger(goal) && goal >= 100 && goal <= 20000) {
    state = { ...state, goal };
    save();
  }
  render();
});

document.querySelector('#theme').addEventListener('click', () => {
  state = { ...state, dark: !state.dark };
  save();
  render();
});

document.querySelector('#export').addEventListener('click', () => {
  document.querySelector('#backup').value = JSON.stringify({ version: 1, books: state.books }, null, 2);
  document.querySelector('#backup-msg').textContent = 'Copy this text to keep a backup.';
});
document.querySelector('#import').addEventListener('click', () => {
  const msg = document.querySelector('#backup-msg');
  let data;
  try {
    data = JSON.parse(document.querySelector('#backup').value);
  } catch {
    msg.textContent = 'Import refused: that is not valid JSON.';
    return;
  }
  if (!validBackup(data)) {
    msg.textContent = 'Import refused: this is not a Reading Log backup.';
    return;
  }
  state = { ...state, books: data.books };
  save();
  render();
  msg.textContent = `Imported ${data.books.length} books.`;
});

render();
