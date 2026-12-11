let tasks = loadState();

const msg = document.querySelector('#msg');
function say(text, ok) {
  msg.className = ok ? 'ok' : 'error';
  msg.textContent = text;
}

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
  if (!tasks.length) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = 'No tasks saved yet.';
    document.querySelector('#list').append(li);
  }
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = document.querySelector('#task').value.trim();
  if (!text) return;
  tasks = [...tasks, { id: Date.now(), text, done: false }];
  saveState(tasks);
  render();
  event.target.reset();
});

document.querySelector('#export').addEventListener('click', () => {
  document.querySelector('#backup').value = JSON.stringify({ version: DATA_VERSION, tasks }, null, 2);
  say('Copy this text and keep it safe. (On a real site you could download it as a .json file.)', true);
});

document.querySelector('#import').addEventListener('click', () => {
  let data;
  try {
    data = JSON.parse(document.querySelector('#backup').value);
  } catch {
    say('That is not valid JSON. Check for missing quotes, commas or brackets.', false);
    return;
  }
  const problem = validateBackup(data);
  if (problem) {
    say(`Import refused: ${problem}`, false); // nothing was changed
    return;
  }
  if (!confirm(`Replace your ${tasks.length} tasks with the ${data.tasks.length} in the backup?`)) return;
  tasks = data.tasks;
  saveState(tasks);
  render();
  say(`Imported ${tasks.length} tasks.`, true);
});

document.querySelector('#break').addEventListener('click', () => {
  localStorage.setItem(STORAGE_KEY, '{"version": 1, "tasks": [oops');
  say('The save is now corrupted. Press ▶ Run: the app starts fresh instead of crashing.', true);
});

render();
