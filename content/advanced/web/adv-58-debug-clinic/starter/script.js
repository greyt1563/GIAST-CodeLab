let state = {
  books: [
    { id: 1, title: 'The Hobbit', pages: 310, finished: true },
    { id: 2, title: 'Wonder', pages: 315, finished: false },
    { id: 3, title: 'Holes', pages: 233, finished: false },
  ],
  filter: 'all',
};

function visible() {
  if (state.filter === 'finished') return state.books.filter((b) => !b.finished);
  if (state.filter === 'reading') return state.books.filter((b) => !b.finished);
  return state.books;
}

function render() {
  const list = document.querySelector('#books');
  list.replaceChildren(
    ...visible().map((book, index) => {
      const li = document.createElement('li');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = book.finished;
      box.setAttribute('aria-label', `Finished ${book.title}`);
      box.addEventListener('change', () => {
        book.finished = !book.finished;
      });
      const name = document.createElement('span');
      name.className = book.finished ? 'grow done' : 'grow';
      name.textContent = `${book.title} (${book.pages} pages)`;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'secondary';
      del.textContent = 'Delete';
      del.addEventListener('click', () => {
        state = { ...state, books: state.books.filter((b, i) => i !== index) };
        render();
      });
      li.append(box, name, del);
      return li;
    }),
  );
  const finished = state.books.filter((b) => b.finished);
  const pages = finished.reduce((sum, b) => sum + b.pages, 0);
  document.querySelector('#summary').textContent = `${finished.length} books finished · ${pages} pages read`;
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const title = document.querySelector('#title').value.trim();
  const pages = document.querySelector('#pages').value;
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
