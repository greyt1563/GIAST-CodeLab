const KEY = 'study-planner:v1';

function dayKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function inDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dayKey(d);
}
function daysUntil(due) {
  const [y, m, d] = due.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) return saved;
  } catch {
    /* broken data: use the sample below */
  }
  return [
    { id: 1, title: 'Maths worksheet', subject: 'Maths', due: inDays(2), done: false },
    { id: 2, title: 'Read chapter 4', subject: 'English', due: inDays(6), done: false },
    { id: 3, title: 'Science notes', subject: 'Science', due: inDays(1), done: true },
    { id: 4, title: 'Fractions quiz revision', subject: 'Maths', due: inDays(-1), done: false },
  ];
}
let tasks = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(tasks));

function dueText(task) {
  const n = daysUntil(task.due);
  if (n < 0) return `overdue by ${-n} day${n === -1 ? '' : 's'}`;
  if (n === 0) return 'due today';
  return `due in ${n} day${n === 1 ? '' : 's'}`;
}

function li(text, className) {
  const el = document.createElement('li');
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

function render() {
  // "YYYY-MM-DD" strings sort correctly as text.
  const sorted = [...tasks].sort((a, b) => a.due.localeCompare(b.due));
  document.querySelector('#tasks').replaceChildren(
    ...sorted.map((task) => {
      const item = document.createElement('li');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.id = `t${task.id}`;
      box.checked = task.done;
      box.addEventListener('change', () => {
        tasks = tasks.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t));
        save();
        render();
      });
      const label = document.createElement('label');
      label.htmlFor = box.id;
      label.className = task.done ? 'grow done' : 'grow';
      label.textContent = `${task.title} (${task.subject})`;
      const due = document.createElement('span');
      due.className = !task.done && daysUntil(task.due) < 0 ? 'error' : 'muted';
      due.textContent = dueText(task);
      item.append(box, label, due);
      return item;
    }),
  );
  if (!tasks.length) document.querySelector('#tasks').append(li('No tasks yet: add one above.', 'muted'));

  // Progress per subject
  const subjects = [...new Set(tasks.map((t) => t.subject))].sort();
  document.querySelector('#progress').replaceChildren(
    ...subjects.map((subject) => {
      const all = tasks.filter((t) => t.subject === subject);
      const done = all.filter((t) => t.done).length;
      const pct = Math.round((done / all.length) * 100);
      const row = document.createElement('div');
      const p = document.createElement('p');
      p.textContent = `${subject} ${done}/${all.length} done (${pct}%)`;
      const bar = document.createElement('div');
      bar.className = 'bar';
      const fill = document.createElement('span');
      fill.style.width = `${pct}%`;
      bar.append(fill);
      row.append(p, bar);
      return row;
    }),
  );

  // Reminders: unfinished and due within 2 days (overdue included)
  const soon = sorted.filter((t) => !t.done && daysUntil(t.due) <= 2);
  document.querySelector('#reminders').replaceChildren(
    ...(soon.length ? soon.map((t) => li(`⏰ ${t.title}: ${dueText(t)}`)) : [li('Nothing due in the next 2 days.', 'muted')]),
  );
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const title = document.querySelector('#title').value.trim();
  const due = document.querySelector('#due').value;
  const error = !title ? 'Give the task a title.' : !due ? 'Choose a due date.' : '';
  document.querySelector('#form-error').textContent = error;
  if (error) return;
  const id = Math.max(0, ...tasks.map((t) => t.id)) + 1;
  tasks = [...tasks, { id, title, subject: document.querySelector('#subject').value, due, done: false }];
  save();
  render();
  event.target.reset();
});

render();
