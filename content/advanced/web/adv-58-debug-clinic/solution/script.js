let state = {
  books: [
    { id: 1, title: 'The Hobbit', pages: 310, finished: true },
    { id: 2, title: 'Wonder', pages: 315, finished: false },
    { id: 3, title: 'Holes', pages: 233, finished: false },
  ],
  filter: 'all',
};

function visible() {
  // Bug 1 fixed: "finished" kept the unfinished books.
  if (state.filter === 'finished') return state.books.filter((b) => b.finished);
  if (state.filter === 'reading') return state.books.filter((b) => !b.finished);
  return state.books;
}

function plural(n, word) {
  return `${n} ${word}${n === 1 ? '' : 's'}`; // Bug 2 fixed: "1 books"
}

function render() {
  const list = document.querySelector('#books');
  list.replaceChildren(
    ...visible().map((book) => {
      const li = document.createElement('li');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = book.finished;
      box.setAttribute('aria-label', `Finished ${book.title}`);
      box.addEventListener('change', () => {
        // Bug 3 fixed: the old code edited the book in place and never re-rendered,
        // so the summary and the filters disagreed with the screen.
        state = { ...state, books: state.books.map((b) => (b.id === book.id ? { ...b, finished: !b.finished } : b)) };
        render();
      });
      const name = document.createElement('span');
      name.className = book.finished ? 'grow done' : 'grow';
      name.textContent = `${book.title} (${book.pages} pages)`;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'secondary';
      del.textContent = 'Delete';
      del.setAttribute('aria-label', `Delete ${book.title}`);
      del.addEventListener('click', () => {
        // Bug 4 fixed: the index came from the FILTERED list, so the wrong book was deleted. Use the id.
        state = { ...state, books: state.books.filter((b) => b.id !== book.id) };
        render();
      });
      li.append(box, name, del);
      return li;
    }),
  );
  const finished = state.books.filter((b) => b.finished);
  const pages = finished.reduce((sum, b) => sum + b.pages, 0);
  document.querySelector('#summary').textContent = `${plural(finished.length, 'book')} finished · ${pages} pages read`;
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const title = document.querySelector('#title').value.trim();
  // Bug 5 fixed: input.value is TEXT, so 310 + "200" became "310200". Convert with Number.
  const pages = Number(document.querySelector('#pages').value);
  // Bug 6 fixed: empty titles and missing page counts were accepted.
  if (!title || !Number.isInteger(pages) || pages < 1) {
    document.querySelector('#summary').textContent = 'Enter a title and a whole number of pages (1 or more).';
    return;
  }
  const id = Math.max(0, ...state.books.map((b) => b.id)) + 1;
  state = { ...state, books: [...state.books, { id, title, pages, finished: false }] };
  render();
  event.target.reset();
});

document.querySelectorAll('[data-filter]').forEach((button) =>
  button.addEventListener('click', () => {
    state = { ...state, filter: button.dataset.filter };
    render();
  }),
);

render();
