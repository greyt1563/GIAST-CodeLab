// Practice REST API (documentation)
//   GET    /notes          list notes (optional ?search=word&sort=title)
//   GET    /notes/:id      one note                       200 or 404
//   POST   /notes          create {title, body}           201 (400 if title missing)
//   PUT    /notes/:id      replace a note                 200
//   PATCH  /notes/:id      change some fields             200
//   DELETE /notes/:id      delete                         204 (no body)
const BASE = 'https://api.example.com';

async function request(method, path, body) {
  const options = { method, headers: { 'Content-Type': 'application/json' } };
  if (body !== undefined) options.body = JSON.stringify(body);
  const response = await fetch(BASE + path, options);
  const data = response.status === 204 ? null : await response.json();
  addRow(method, path, response.status, data);
  return { status: response.status, data };
}

function addRow(method, path, status, data) {
  const tr = document.createElement('tr');
  for (const value of [method, path, status, data === null ? '(no body)' : JSON.stringify(data).slice(0, 70)]) {
    const td = document.createElement('td');
    td.textContent = value;
    tr.append(td);
  }
  document.querySelector('#log').append(tr);
}

async function lifecycle() {
  document.querySelector('#log').replaceChildren();
  const list = await request('GET', '/notes');
  console.log(`There are ${list.data.length} notes`);

  const created = await request('POST', '/notes', { title: 'REST practice', body: 'Created with POST' });
  const id = created.data.id;
  console.log('Created note id', id, '(status', created.status + ')');

  const one = await request('GET', `/notes/${id}`);
  console.log('Read back:', one.data.title);

  const patched = await request('PATCH', `/notes/${id}`, { body: 'Changed with PATCH' });
  console.log('Updated body:', patched.data.body);

  const deleted = await request('DELETE', `/notes/${id}`);
  console.log('Delete status', deleted.status);

  const gone = await request('GET', `/notes/${id}`);
  console.log('After delete:', gone.status, gone.data.error);

  const bad = await request('POST', '/notes', { body: 'No title' });
  console.log('Bad request:', bad.status, bad.data.error);

  console.table([
    { method: 'GET', crud: 'Read', expected: 200, got: list.status },
    { method: 'POST', crud: 'Create', expected: 201, got: created.status },
    { method: 'GET /:id', crud: 'Read one', expected: 200, got: one.status },
    { method: 'PATCH', crud: 'Update', expected: 200, got: patched.status },
    { method: 'DELETE', crud: 'Delete', expected: 204, got: deleted.status },
    { method: 'GET (deleted)', crud: 'Read', expected: 404, got: gone.status },
    { method: 'POST (no title)', crud: 'Create', expected: 400, got: bad.status },
  ]);
}

document.querySelector('#run').addEventListener('click', () => {
  lifecycle().catch((err) => console.error('Request failed:', err.message));
});
document.querySelector('#reset').addEventListener('click', () => {
  codelab.mockServer.reset();
  console.log('Practice data reset. Press ▶ Run to start again.');
});
