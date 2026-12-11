const BASE = 'https://api.example.com';
let items = [];
const msg = document.querySelector('#msg');

async function api(method, path, body) {
  const options = { method, headers: { 'Content-Type': 'application/json' } };
  if (body !== undefined) options.body = JSON.stringify(body);
  const response = await fetch(BASE + path, options);
  const data = response.status === 204 ? null : await response.json();
  return { ok: response.ok, status: response.status, data };
}

function render() {
  document.querySelector('#items').replaceChildren(
    ...items.map((item) => {
      const li = document.createElement('li');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = item.done;
      box.setAttribute('aria-label', `${item.name} packed`);
      box.addEventListener('change', async () => {
        const res = await api('PATCH', `/items/${item.id}`, { done: box.checked });
        if (res.ok) items = items.map((i) => (i.id === item.id ? res.data : i));
        render();
      });
      const span = document.createElement('span');
      span.className = item.done ? 'grow done' : 'grow';
      span.textContent = item.name;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'secondary';
      del.textContent = 'Delete';
      del.setAttribute('aria-label', `Delete ${item.name}`);
      del.addEventListener('click', async () => {
        await api('DELETE', `/items/${item.id}`);
        msg.textContent = `Deleted ${item.name}`;
      });
      li.append(box, span, del);
      return li;
    }),
  );
}

async function loadItems() {
  msg.textContent = 'Loading…';
  try {
    const res = await api('GET', '/items');
    items = res.data;
    msg.textContent = `${items.length} items`;
    render();
  } catch {
    msg.textContent = 'Could not reach the server. Try again later.';
  }
}

document.querySelector('#add').addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = document.querySelector('#name').value.trim();
  try {
    const res = await api('POST', '/items', { name, done: false });
    items = [...items, res.data];
    msg.textContent = 'Saved!';
    render();
    event.target.reset();
  } catch {
    msg.textContent = 'Could not reach the server.';
  }
});

loadItems();
