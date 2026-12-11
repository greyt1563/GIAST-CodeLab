let tasks = [];
try {
  tasks = loadState();
} catch (err) {
  // The starter crashes here when nothing is saved yet or the save is broken. Fix loadState()!
  console.warn('loadState failed:', err.message);
  tasks = [];
}

const msg = document.querySelector('#msg');

function render() {
  document.querySelector('#list').replaceChildren(
    ...tasks.map((t) => {
      const li = document.createElement('li');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = t.done;
      box.setAttribute('aria-label', t.text);
      box.addEventListener('change', () => {
        tasks = tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x));
        saveState(tasks);
        render();
      });
      const span = document.createElement('span');
      span.className = t.done ? 'grow done' : 'grow';
      span.textContent = t.text;
      li.append(box, span);
      return li;
    }),
  );
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = document.querySelector('#task').value.trim();
  if (!text) return;
  tasks = [...tasks, { id: Date.now(), text, done: false }];
  saveState(tasks); // saves automatically after every change
  render();
  event.target.reset();
});

document.querySelector('#export').addEventListener('click', () => {
  document.querySelector('#backup').value = JSON.stringify({ version: DATA_VERSION, tasks }, null, 2);
  msg.textContent = 'Copy this text and keep it safe. (On a real site you could download it as a .json file.)';
});

document.querySelector('#import').addEventListener('click', () => {
  // TODO 3: parse the textarea, check it with validateBackup, and only then replace tasks.
  //         Show a clear error for invalid JSON or the wrong structure.
  msg.textContent = 'Import is not written yet.';
});

document.querySelector('#break').addEventListener('click', () => {
  localStorage.setItem(STORAGE_KEY, '{"version": 1, "tasks": [oops');
  msg.textContent = 'The save is now corrupted. Press ▶ Run to reload the app and see what happens.';
});

render();
