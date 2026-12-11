// main.js: the interface. All data now comes from the API, not localStorage.
const $ = (id) => document.querySelector(`#${id}`);

function showError(message) {
  $('banner').textContent = message ? `⚠ ${message}` : '';
  $('banner').hidden = !message;
}

async function refresh() {
  $('status').textContent = 'Loading…';
  try {
    const [notes, stats] = await Promise.all([listNotes($('search').value.trim(), $('sort').value), getStats()]);
    showError('');
    $('notes').replaceChildren(
      ...notes.map((n) => {
        const li = document.createElement('li');
        const span = document.createElement('span');
        span.className = 'grow';
        span.textContent = n.tag ? `${n.title} #${n.tag}` : n.title;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'secondary';
        del.textContent = 'Delete';
        del.setAttribute('aria-label', `Delete ${n.title}`);
        del.addEventListener('click', async () => {
          del.disabled = true;
          try {
            await deleteNote(n.id); // confirmed update: the list changes only after the server agrees
            await refresh();
          } catch (err) {
            showError(err.message);
            del.disabled = false;
          }
        });
        li.append(span, del);
        return li;
      }),
    );
    $('status').textContent = `${notes.length} shown · ${stats.count} on the server · longest: “${stats.longest}”`;
  } catch (err) {
    $('status').textContent = '';
    showError(err.message);
  }
}

$('add').addEventListener('submit', async (event) => {
  event.preventDefault();
  $('add-btn').disabled = true;
  try {
    await addNote($('title').value, $('tag').value);
    event.target.reset();
    showError('');
    await refresh();
  } catch (err) {
    showError(err.message); // e.g. "title is required" from the server's 400 response
  } finally {
    $('add-btn').disabled = false;
  }
});

$('server-off').addEventListener('change', (e) => {
  codelab.mockServer.down = e.target.checked;
  refresh();
});
$('search').addEventListener('input', refresh);
$('sort').addEventListener('change', refresh);
refresh();
