// Habit Tracker: state → render, saved in localStorage.
const KEY = 'habits:v1';

// Dates as "YYYY-MM-DD" in the user's own time zone.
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
function addHabit(name) {
  const id = Math.max(0, ...state.habits.map((h) => h.id)) + 1;
  state = { ...state, habits: [...state.habits, { id, name, dates: [] }] };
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
  // TODO 1: count the days in a row the habit was done, ending today
  //         (or yesterday, if today is not ticked yet). A missed day resets it.
  return 0;
}

function weekPercent() {
  // TODO 2: percentage of (habit, day) check-ins done in the last 7 days.
  return 0;
}

// TODO 3: deleteHabit(id) with a confirm() question.
// TODO 4: refuse empty or duplicate names with a message in #add-error.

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
      s.textContent = `🔥 ${streak(habit.dates)}`;
      li.append(box, label, s);
      return li;
    }),
  );
  const pct = weekPercent();
  document.querySelector('#week-text').textContent = `${pct}% of this week’s check-ins done`;
  document.querySelector('#week-bar').style.width = `${pct}%`;
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#habit-name');
  addHabit(input.value.trim());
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
