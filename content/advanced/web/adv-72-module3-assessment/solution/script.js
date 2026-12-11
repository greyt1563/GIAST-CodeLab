const BASE = 'https://api.example.com';
const PREFS_KEY = 'supplies:prefs:v1';
let items = [];
const msg = document.querySelector('#msg');

function say(text, isError) {
  msg.className = isError ? 'error' : '';
  msg.textContent = text;
}

// Throws on network failures AND on 4xx/5xx answers, with the server's message.
async function api(method, path, body) {
  const options = { method, headers: { 'Content-Type': 'application/json' } };
  if (body !== undefined) options.body = JSON.stringify(body);
  let response;
  try {
    response = await fetch(BASE + path, options);
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error((data && data.error) || `Request failed (${response.status})`);
  return data;
}

function validName(name, exceptId) {
  if (!name) return 'Type an item name.';
  if (name.length > 40) return 'Use 40 characters or fewer.';
  if (items.some((i) => i.id !== exceptId && i.name.toLowerCase() === name.toLowerCase())) return `${name} is already on the list.`;
  return '';
}

// Persistence for a preference: remembered between visits.
function loadPrefs() {
  try {
    return { hideDone: false, ...JSON.parse(localStorage.getItem(PREFS_KEY)) };
  } catch {
    return { hideDone: false };
  }
}
let prefs = loadPrefs();

function button(text, label, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'secondary';
  b.textContent = text;
  b.setAttribute('aria-label', label);
  b.addEventListener('click', onClick);
  return b;
}

function render() {
  document.querySelector('#hide-done').checked = prefs.hideDone;
  const shown = prefs.hideDone ? items.filter((i) => !i.done) : items;
  document.querySelector('#items').replaceChildren(
    ...shown.map((item) => {
      const li = document.createElement('li');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = item.done;
      box.setAttribute('aria-label', `${item.name} packed`);
      box.addEventListener('change', async () => {
        try {
          const updated = await api('PATCH', `/items/${item.id}`, { done: box.checked });
          items = items.map((i) => (i.id === item.id ? updated : i));
        } catch (err) {
          say(err.message, true);
        }
        render();
      });
      const span = document.createElement('span');
      span.className = item.done ? 'grow done' : 'grow';
      span.textContent = item.name;
      const rename = button('Rename', `Rename ${item.name}`, async () => {
        const name = (prompt('New name', item.name) || '').trim();
        if (!name || name === item.name) return;
        const problem = validName(name, item.id);
        if (problem) return say(problem, true);
        try {
          const updated = await api('PATCH', `/items/${item.id}`, { name });
          items = items.map((i) => (i.id === item.id ? updated : i));
          say(`Renamed to ${updated.name}.`);
          render();
        } catch (err) {
          say(err.message, true);
        }
      });
      const del = button('Delete', `Delete ${item.name}`, async () => {
        try {
          await api('DELETE', `/items/${item.id}`);
          // Bug 2 fixed: the server deleted the item but our state still had it and nothing re-rendered.
          items = items.filter((i) => i.id !== item.id);
          say(`Deleted ${item.name}.`);
          render();
        } catch (err) {
          say(err.message, true);
        }
      });
      li.append(box, span, rename, del);
      return li;
    }),
  );
}

async function loadItems() {
  say('Loading…');
  try {
    items = await api('GET', '/items');
    say(`${items.length} items`);
    render();
  } catch (err) {
    say(err.message, true);
  }
}

document.querySelector('#add').addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = document.querySelector('#name').value.trim();
  const problem = validName(name);
  if (problem) return say(problem, true);
  const btn = document.querySelector('#add-btn');
  btn.disabled = true;
  try {
    // Bug 1 fixed: a 400 response used to be treated as success, adding "undefined" to the list
    // and saying "Saved!". api() now throws for every failed request and nothing is added.
    const created = await api('POST', '/items', { name, done: false });
    items = [...items, created];
    say('Saved!');
    render();
    event.target.reset();
  } catch (err) {
    say(err.message, true);
  } finally {
    btn.disabled = false;
  }
});

document.querySelector('#hide-done').addEventListener('change', (e) => {
  prefs = { ...prefs, hideDone: e.target.checked };
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  render();
});

loadItems();
