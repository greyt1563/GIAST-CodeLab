let state = {
  tasks: [
    { id: 1, text: 'Pack PE kit', done: false },
    { id: 2, text: 'Revise for the quiz', done: true },
    { id: 3, text: 'Return library book', done: false },
  ],
};
let remaining = 2; // number of tasks not done

function currentFilter() {
  return location.hash.replace('#/', '') || 'all';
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
  document.querySelector('#count').textContent = `${remaining} left to do`;
  document.querySelectorAll('nav a').forEach((a) => {
    if (a.getAttribute('href') === `#/${filter}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = document.querySelector('#task').value;
  const id = Math.max(0, ...state.tasks.map((t) => t.id)) + 1;
  state = { ...state, tasks: [...state.tasks, { id, text, done: false }] };
  remaining++;
  render();
  event.target.reset();
});

window.addEventListener('hashchange', render);
render();
