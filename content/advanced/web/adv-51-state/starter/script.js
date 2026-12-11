// ONE source of truth: the screen is always drawn from this object.
let state = {
  habits: [
    { id: 1, name: 'Read for 20 minutes', done: false },
    { id: 2, name: 'Drink water', done: true },
    { id: 3, name: 'Practise coding', done: false },
  ],
};

// Actions return a NEW state instead of editing the old one.
function addHabit(current, name) {
  const id = Math.max(0, ...current.habits.map((h) => h.id)) + 1;
  return { ...current, habits: [...current.habits, { id, name, done: false }] };
}

function toggleHabit(current, id) {
  // TODO 1: return a new state where the habit with this id has done flipped.
  //         Tip: current.habits.map((h) => (h.id === id ? { ...h, done: !h.done } : h))
  return current;
}

// Derived value: calculated from state, never stored.
function percentDone(current) {
  // TODO 2: return the percentage of habits that are done (0 when there are none).
  return 0;
}

// render(state) → interface
function render() {
  const list = document.querySelector('#habit-list');
  list.replaceChildren(
    ...state.habits.map((habit) => {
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
  const pct = percentDone(state);
  document.querySelector('#progress-text').textContent = `${pct}% done today`;
  document.querySelector('#progress-bar').style.width = `${pct}%`;
}

// Every change goes through update(): new state, log it, draw it.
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
