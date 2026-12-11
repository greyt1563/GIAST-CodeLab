// ONE source of truth: the screen is always drawn from this object.
let state = {
  habits: [
    { id: 1, name: 'Read for 20 minutes', done: false },
    { id: 2, name: 'Drink water', done: true },
    { id: 3, name: 'Practise coding', done: false },
  ],
  filter: 'all', // the filter is state too (assignment)
};

function addHabit(current, name) {
  const id = Math.max(0, ...current.habits.map((h) => h.id)) + 1;
  return { ...current, habits: [...current.habits, { id, name, done: false }] };
}

function toggleHabit(current, id) {
  return { ...current, habits: current.habits.map((h) => (h.id === id ? { ...h, done: !h.done } : h)) };
}

function setFilter(current, filter) {
  return { ...current, filter };
}

function percentDone(current) {
  if (current.habits.length === 0) return 0;
  const done = current.habits.filter((h) => h.done).length;
  return Math.round((done / current.habits.length) * 100);
}

function visibleHabits(current) {
  if (current.filter === 'done') return current.habits.filter((h) => h.done);
  if (current.filter === 'pending') return current.habits.filter((h) => !h.done);
  return current.habits;
}

function render() {
  const filters = document.querySelector('#filters');
  filters.replaceChildren(
    ...['all', 'done', 'pending'].map((name) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = state.filter === name ? '' : 'secondary';
      b.textContent = name[0].toUpperCase() + name.slice(1);
      b.setAttribute('aria-pressed', String(state.filter === name));
      b.addEventListener('click', () => update(setFilter(state, name)));
      return b;
    }),
  );

  const list = document.querySelector('#habit-list');
  const shown = visibleHabits(state);
  list.replaceChildren(
    ...shown.map((habit) => {
      const li = document.createElement('li');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = habit.done;
      box.id = `h${habit.id}`;
      box.addEventListener('change', () => update(toggleHabit(state, habit.id)));
      const label = document.createElement('label');
      label.htmlFor = box.id;
      label.className = habit.done ? 'grow done' : 'grow';
      label.textContent = habit.name;
      li.append(box, label);
      return li;
    }),
  );
  if (!shown.length) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = 'Nothing here yet.';
    list.append(li);
  }
  const pct = percentDone(state);
  document.querySelector('#progress-text').textContent = `${pct}% done today`;
  document.querySelector('#progress-bar').style.width = `${pct}%`;
}

function update(next) {
  state = next;
  console.log('state', JSON.stringify(state));
  render();
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#habit-name');
  const name = input.value.trim();
  if (name) update(addHabit(state, name));
  input.value = '';
});

render();
