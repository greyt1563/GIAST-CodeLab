// 100 generated test records (the same every run, so results are repeatable).
const SUBJECTS = ['Maths', 'Science', 'English', 'History', 'Art'];
const TOPICS = ['fractions', 'forces', 'poetry', 'Romans', 'colour', 'algebra', 'cells', 'essays', 'castles', 'shading'];
const notes = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  title: `${SUBJECTS[i % 5]} note ${i + 1}: ${TOPICS[(i * 7) % 10]}`,
  priority: ['high', 'medium', 'low'][(i * 7) % 3],
  date: `2026-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
}));

const PAGE_SIZE = 10;
let page = 1;

function render() {
  console.time('search + sort');
  const term = document.querySelector('#search').value.trim().toLowerCase();
  // TODO 1: case-insensitive partial search on the title.
  let results = notes;
  // TODO 2: sort a COPY using the dropdown (newest, title, priority then date).
  console.timeEnd('search + sort');

  // TODO 3: pagination. pages = Math.ceil(results.length / PAGE_SIZE); show only this page's slice,
  //         keep page between 1 and pages, and disable Previous/Next at the ends.
  const shown = results;

  document.querySelector('#status').textContent = `${results.length} notes`;
  document.querySelector('#list').replaceChildren(
    ...shown.map((n) => {
      const li = document.createElement('li');
      li.textContent = `${n.title} · ${n.priority} · ${n.date}`;
      return li;
    }),
  );
}

document.querySelector('#search').addEventListener('input', () => {
  page = 1; // a new search starts on page 1
  render();
});
document.querySelector('#sort').addEventListener('change', render);
document.querySelector('#prev').addEventListener('click', () => {
  page--;
  render();
});
document.querySelector('#next').addEventListener('click', () => {
  page++;
  render();
});

render();
