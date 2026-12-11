const KEY = 'study-planner:v1';

function dayKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function inDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dayKey(d);
}
// Whole days from today until a "YYYY-MM-DD" date (negative = overdue).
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

function render() {
  // TODO 1: sort a COPY of the tasks so the nearest deadline comes first.
  const list = tasks;
  document.querySelector('#tasks').replaceChildren(
    ...list.map((task) => {
      const li = document.createElement('li');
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
      due.className = 'muted';
      due.textContent = dueText(task);
      li.append(box, label, due);
      return li;
    }),
  );
  // TODO 2: progress by subject: for each subject, "Maths 1/2 done (50%)" and a .bar.
  // TODO 3: reminders: unfinished tasks due within 2 days (including overdue ones).
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const title = document.querySelector('#title').value.trim();
  const due = document.querySelector('#due').value;
  // TODO 4: refuse an empty title or a missing date with a message in #form-error.
  const id = Math.max(0, ...tasks.map((t) => t.id)) + 1;
  tasks = [...tasks, { id, title, subject: document.querySelector('#subject').value, due, done: false }];
  save();
  render();
  event.target.reset();
});

render();
