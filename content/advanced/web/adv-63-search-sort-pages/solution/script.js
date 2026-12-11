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
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };
let page = 1;

// Ranking (assignment): exact title start = 3 points, whole word = 2, anywhere = 1.
function score(note, term) {
  const title = note.title.toLowerCase();
  if (!term) return 0;
  if (title.startsWith(term)) return 3;
  if (title.split(/[\s:]+/).includes(term)) return 2;
  return title.includes(term) ? 1 : 0;
}

const comparers = {
  newest: (a, b) => b.date.localeCompare(a.date),
  title: (a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }),
  priority: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || b.date.localeCompare(a.date),
};

function render() {
  console.time('search + sort');
  const term = document.querySelector('#search').value.trim().toLowerCase();
  const byChoice = comparers[document.querySelector('#sort').value];
  const results = notes
    .map((n) => ({ note: n, score: score(n, term) }))
    .filter((r) => !term || r.score > 0)
    .sort((a, b) => b.score - a.score || byChoice(a.note, b.note)) // best matches first
    .map((r) => r.note);
  console.timeEnd('search + sort');

  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  page = Math.min(Math.max(page, 1), pages);
  const start = (page - 1) * PAGE_SIZE;
  const shown = results.slice(start, start + PAGE_SIZE);

  document.querySelector('#status').textContent = results.length
    ? `Showing ${start + 1}–${start + shown.length} of ${results.length} notes`
    : 'No notes match. Try a shorter word.';
  document.querySelector('#page-info').textContent = `Page ${page} of ${pages}`;
  document.querySelector('#prev').disabled = page === 1;
  document.querySelector('#next').disabled = page === pages;
  document.querySelector('#list').replaceChildren(
    ...shown.map((n) => {
      const li = document.createElement('li');
      li.textContent = `${n.title} · ${n.priority} · ${n.date}`;
      return li;
    }),
  );
}

document.querySelector('#search').addEventListener('input', () => {
  page = 1;
  render();
});
document.querySelector('#sort').addEventListener('change', () => {
  page = 1;
  render();
});
document.querySelector('#prev').addEventListener('click', () => {
  page--;
  render();
});
document.querySelector('#next').addEventListener('click', () => {
  page++;
  render();
});

render();
