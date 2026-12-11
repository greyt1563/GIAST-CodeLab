const KEY = 'todo-tasks-v1';

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved.filter((t) => t && typeof t.text === 'string') : [];
  } catch {
    return [];
  }
}
function save() {
  localStorage.setItem(KEY, JSON.stringify(tasks));
}

let tasks = load();

const form = document.querySelector('#add-form');
const input = document.querySelector('#task');
const priority = document.querySelector('#priority');
const error = document.querySelector('#task-error');
const list = document.querySelector('#list');
const count = document.querySelector('#count');

function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const li = document.createElement('li');
    if (task.done) li.classList.add('done');
    if (task.priority === 'high') li.classList.add('high');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = task.done;
    box.setAttribute('aria-label', `Done: ${task.text}`);
    box.addEventListener('change', () => {
      task.done = box.checked;
      save();
      render();
    });
    const span = document.createElement('span');
    span.textContent = task.text;
    const del = document.createElement('button');
    del.type = 'button';
    del.textContent = '🗑';
    del.setAttribute('aria-label', `Delete ${task.text}`);
    del.addEventListener('click', () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      save();
      render();
    });
    li.append(box, span, del);
    list.append(li);
  }
  const done = tasks.filter((t) => t.done).length;
  count.textContent = `${done} of ${tasks.length} tasks done`;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (text.length < 3) {
    error.textContent = 'Please type at least 3 characters.';
    input.setAttribute('aria-invalid', 'true');
    return;
  }
  if (tasks.some((t) => t.text.toLowerCase() === text.toLowerCase())) {
    error.textContent = 'That task is already on the list.';
    return;
  }
  error.textContent = '';
  input.removeAttribute('aria-invalid');
  tasks.push({ id: Date.now(), text, done: false, priority: priority.value });
  save();
  render();
  form.reset();
  input.focus();
});

document.querySelector('#clear-done').addEventListener('click', () => {
  tasks = tasks.filter((t) => !t.done);
  save();
  render();
});

render();
