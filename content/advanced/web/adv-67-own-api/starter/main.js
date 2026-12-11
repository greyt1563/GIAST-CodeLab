// main.js: the interface. All data now comes from the API, not localStorage.
const $ = (id) => document.querySelector(`#${id}`);

async function refresh() {
  $('status').textContent = 'Loading…';
  try {
    const notes = await listNotes($('search').value.trim(), $('sort').value);
    $('notes').replaceChildren(
      ...notes.map((n) => {
        const li = document.createElement('li');
        const span = document.createElement('span');
        span.className = 'grow';
        span.textContent = n.tag ? `${n.title} #${n.tag}` : n.title;
        // TODO 2: a Delete button that calls deleteNote(n.id) and then refresh().
        li.append(span);
        return li;
      }),
    );
    $('status').textContent = `${notes.length} notes`;
  } catch (err) {
    // TODO 3: show a friendly message in #banner (and hide it again when things work).
    $('status').textContent = '';
    console.warn(err.message);
  }
}

$('add').addEventListener('submit', async (event) => {
  event.preventDefault();
  $('add-btn').disabled = true; // stop double submits while waiting
  try {
    await addNote($('title').value, $('tag').value);
    event.target.reset();
    await refresh();
  } catch (err) {
    console.warn(err.message); // TODO 4: show the server's 400 message to the user
  } finally {
    $('add-btn').disabled = false;
  }
});

$('server-off').addEventListener('change', (e) => {
  codelab.mockServer.down = e.target.checked; // simulate the server being stopped
  refresh();
});
$('search').addEventListener('input', refresh);
$('sort').addEventListener('change', refresh);
refresh();
