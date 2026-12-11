// Practice REST API (documentation)
//   GET    /notes          list notes (optional ?search=word&sort=title)
//   GET    /notes/:id      one note                       200 or 404
//   POST   /notes          create {title, body}           201 (400 if title missing)
//   PUT    /notes/:id      replace a note                 200
//   PATCH  /notes/:id      change some fields             200
//   DELETE /notes/:id      delete                         204 (no body)
const BASE = 'https://api.example.com';

// One helper for every request: sends JSON, logs a row, returns { status, data }.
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
  // READ the list
  const list = await request('GET', '/notes');
  console.log(`There are ${list.data.length} notes`);
  // CREATE
  const created = await request('POST', '/notes', { title: 'REST practice', body: 'Created with POST' });
  const id = created.data.id;
  console.log('Created note id', id);
  // TODO 1: READ it back with GET /notes/:id
  // TODO 2: UPDATE it with PATCH (change only the body)
  // TODO 3: DELETE it, then GET it again and expect 404
  // TODO 4: send a POST with no title and record the 400 error message
}

document.querySelector('#run').addEventListener('click', () => {
  lifecycle().catch((err) => console.error('Request failed:', err.message));
});
document.querySelector('#reset').addEventListener('click', () => {
  codelab.mockServer.reset(); // CodeLab helper: restores the 3 sample notes
  console.log('Practice data reset. Press ▶ Run to start again.');
});
