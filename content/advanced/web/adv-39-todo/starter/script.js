// Week 39: validation, feedback and localStorage.
// In Web Lab, localStorage is saved for THIS lesson only (in this browser).
const KEY = 'todo-tasks-v1';

// Load saved tasks. JSON.parse can fail on damaged data, so fall back to [].
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
function save() {
  localStorage.setItem(KEY, JSON.stringify(tasks));
}

let tasks = load(); // [{ id, text, done }]

const form = document.querySelector('#add-form');
const input = document.querySelector('#task');
const error = document.querySelector('#task-error');
const list = document.querySelector('#list');

function render() {
  list.replaceChildren(); // remove the old list
  for (const task of tasks) {
    const li = document.createElement('li');
    if (task.done) li.classList.add('done');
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
    span.textContent = task.text; // textContent: safe even if the task contains <tags>
    li.append(box, span);
    list.append(li);
  }
  // YOUR TURN 3: show "2 of 5 tasks done" in #count
}

form.addEventListener('submit', (event) => {
  event.preventDefault(); // stay on the page
  const text = input.value.trim();
  if (text.length < 3) {
    error.textContent = 'Please type at least 3 characters.';
    input.setAttribute('aria-invalid', 'true');
    return;
  }
  error.textContent = '';
  input.removeAttribute('aria-invalid');
  tasks.push({ id: Date.now(), text, done: false });
  save();
  render();
  form.reset();
});

render();

// YOUR TURN
// 1. Add a 🗑 delete button to each task (filter it out of tasks, save, render).
// 2. Press ▶ Run again: your tasks come back because they were saved.
// 3. (above) Show a counter.
// 4. Assignment: a priority select (low/high) shown with the .high class, and a
//    "Clear completed" button.
