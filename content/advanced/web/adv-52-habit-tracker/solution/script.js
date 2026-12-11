// Habit Tracker: state → render, saved in localStorage.
const KEY = 'habits:v1';

function dayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return dayKey(d);
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved && Array.isArray(saved.habits) ? saved : { habits: [] };
  } catch {
    return { habits: [] };
  }
}
let state = load();

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

// ---- logic ----
function validateName(name) {
  if (!name) return 'Type a habit name first.';
  if (state.habits.some((h) => h.name.toLowerCase() === name.toLowerCase())) return `You already track “${name}”.`;
  return '';
}

function addHabit(name) {
  const id = Math.max(0, ...state.habits.map((h) => h.id)) + 1;
  state = { ...state, habits: [...state.habits, { id, name, dates: [] }] };
}

function deleteHabit(id) {
  state = { ...state, habits: state.habits.filter((h) => h.id !== id) };
}

function toggleToday(id) {
  const today = daysAgo(0);
  state = {
    ...state,
    habits: state.habits.map((h) => {
      if (h.id !== id) return h;
      const dates = h.dates.includes(today) ? h.dates.filter((d) => d !== today) : [...h.dates, today];
      return { ...h, dates };
    }),
  };
}

function streak(dates) {
  const done = new Set(dates);
  let start = done.has(daysAgo(0)) ? 0 : 1; // today not ticked yet? count from yesterday
  let count = 0;
  while (done.has(daysAgo(start + count))) count++;
  return count;
}

function weekPercent() {
  if (!state.habits.length) return 0;
  const week = Array.from({ length: 7 }, (_, i) => daysAgo(i));
  const done = state.habits.reduce((sum, h) => sum + week.filter((d) => h.dates.includes(d)).length, 0);
  return Math.round((done / (state.habits.length * 7)) * 100);
}

// ---- interface ----
function render() {
  const list = document.querySelector('#habit-list');
  const today = daysAgo(0);
  list.replaceChildren(
    ...state.habits.map((habit) => {
      const li = document.createElement('li');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.id = `h${habit.id}`;
      box.checked = habit.dates.includes(today);
      box.addEventListener('change', () => {
        toggleToday(habit.id);
        save();
        render();
      });
      const label = document.createElement('label');
      label.htmlFor = box.id;
      label.className = 'grow';
      label.textContent = habit.name;
      const s = document.createElement('span');
      const n = streak(habit.dates);
      s.textContent = `🔥 ${n}`;
      s.setAttribute('aria-label', `${n} day streak`);
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'secondary';
      del.textContent = 'Delete';
      del.setAttribute('aria-label', `Delete ${habit.name}`);
      del.addEventListener('click', () => {
        if (!confirm(`Delete “${habit.name}” and its history?`)) return;
        deleteHabit(habit.id);
        save();
        render();
      });
      li.append(box, label, s, del);
      return li;
    }),
  );
  if (!state.habits.length) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = 'No habits yet. Add one above or load a sample week.';
    list.append(li);
  }
  const pct = weekPercent();
  document.querySelector('#week-text').textContent = `${pct}% of this week’s check-ins done`;
  document.querySelector('#week-bar').style.width = `${pct}%`;
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#habit-name');
  const name = input.value.trim();
  const problem = validateName(name);
  document.querySelector('#add-error').textContent = problem;
  input.setAttribute('aria-invalid', String(Boolean(problem)));
  if (problem) return;
  addHabit(name);
  save();
  render();
  input.value = '';
});

document.querySelector('#sample').addEventListener('click', () => {
  state = {
    habits: [
      { id: 1, name: 'Read 20 minutes', dates: [daysAgo(0), daysAgo(1), daysAgo(2), daysAgo(4)] },
      { id: 2, name: 'Walk the dog', dates: [daysAgo(1), daysAgo(2), daysAgo(3), daysAgo(4), daysAgo(5), daysAgo(6)] },
      { id: 3, name: 'Practise coding', dates: [daysAgo(0), daysAgo(2)] },
    ],
  };
  save();
  render();
});

render();
