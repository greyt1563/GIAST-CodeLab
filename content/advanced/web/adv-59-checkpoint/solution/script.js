let state = {
  tasks: [
    { id: 1, text: 'Pack PE kit', done: false },
    { id: 2, text: 'Revise for the quiz', done: true },
    { id: 3, text: 'Return library book', done: false },
  ],
};
// Bug 1 fixed: "remaining" was a second copy of the data that drifted out of sync.
// It is now DERIVED from state every time we render.
const remaining = () => state.tasks.filter((t) => !t.done).length;

function currentFilter() {
  const name = location.hash.replace('#/', '');
  return ['all', 'active', 'done'].includes(name) ? name : 'all';
}

function render() {
  const filter = currentFilter();
  const shown = state.tasks.filter((t) => (filter === 'active' ? !t.done : filter === 'done' ? t.done : true));
  document.querySelector('#list').replaceChildren(
    ...shown.map((task) => {
      const li = document.createElement('li');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.id = `t${task.id}`;
      box.checked = task.done;
      box.addEventListener('change', () => {
        state = { ...state, tasks: state.tasks.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)) };
        render();
      });
      const label = document.createElement('label');
      label.htmlFor = box.id;
      label.className = task.done ? 'grow done' : 'grow';
      label.textContent = task.text;
      li.append(box, label);
      return li;
    }),
  );
  const n = remaining();
  document.querySelector('#count').textContent = `${n} left to do`;
  document.querySelector('#clear').disabled = !state.tasks.some((t) => t.done);
  document.querySelectorAll('nav a').forEach((a) => {
    // Bug 3 fixed: the Done link was "#done", but the router reads "#/done".
    if (a.getAttribute('href') === `#/${filter}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = document.querySelector('#task').value.trim();
  // Bug 2 fixed: blank (or spaces-only) tasks were accepted.
  document.querySelector('#error').textContent = text ? '' : 'Type a task first.';
  if (!text) return;
  const id = Math.max(0, ...state.tasks.map((t) => t.id)) + 1;
  state = { ...state, tasks: [...state.tasks, { id, text, done: false }] };
  render();
  event.target.reset();
});

// Live challenge: Clear completed. New state = only the tasks that are not done.
document.querySelector('#clear').addEventListener('click', () => {
  state = { ...state, tasks: state.tasks.filter((t) => !t.done) };
  render();
});

window.addEventListener('hashchange', render);
render();
