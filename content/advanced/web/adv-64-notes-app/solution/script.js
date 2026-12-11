// script.js: interface.
let notes = loadNotes();
const $ = (id) => document.querySelector(`#${id}`);

function button(text, label, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'secondary';
  b.textContent = text;
  b.setAttribute('aria-label', label);
  b.addEventListener('click', onClick);
  return b;
}

function resetEditor() {
  $('editor').reset();
  $('note-id').value = '';
  $('save').textContent = 'Save note';
  $('error').textContent = '';
}

function render() {
  const shown = searchNotes(notes, $('search').value, $('sort').value);
  $('count').textContent = `${shown.length} of ${notes.length} notes`;
  $('notes').replaceChildren(
    ...shown.map((n) => {
      const li = document.createElement('li');
      const text = document.createElement('div');
      text.className = 'grow';
      const h = document.createElement('strong');
      h.textContent = `${n.pinned ? '📌 ' : ''}${n.title}`;
      const p = document.createElement('div');
      p.className = 'muted';
      p.textContent = `${n.body.slice(0, 80)}${n.body.length > 80 ? '…' : ''}`;
      const tags = document.createElement('small');
      tags.textContent = `${n.tags.map((t) => `#${t}`).join(' ')} · edited ${n.updated.slice(0, 16).replace('T', ' ')}`;
      text.append(h, p, tags);
      const pin = button(n.pinned ? 'Unpin' : '📌 Pin', `${n.pinned ? 'Unpin' : 'Pin'} ${n.title}`, () => {
        notes = togglePin(notes, n.id);
        saveNotes(notes);
        render();
      });
      const edit = button('Edit', `Edit ${n.title}`, () => {
        $('note-id').value = n.id;
        $('title').value = n.title;
        $('body').value = n.body;
        $('tags').value = n.tags.join(', ');
        $('save').textContent = 'Save changes';
        $('title').focus();
      });
      const del = button('Delete', `Delete ${n.title}`, () => {
        if (!confirm(`Delete “${n.title}”?`)) return;
        notes = deleteNote(notes, n.id);
        saveNotes(notes);
        if (Number($('note-id').value) === n.id) resetEditor();
        render();
      });
      li.append(text, pin, edit, del);
      return li;
    }),
  );
  if (!shown.length) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = notes.length ? 'No notes match your search.' : 'No notes yet: write your first one above.';
    $('notes').append(li);
  }
}

$('editor').addEventListener('submit', (event) => {
  event.preventDefault();
  const title = $('title').value.trim();
  if (!title) {
    $('error').textContent = 'Give the note a title.';
    return;
  }
  const fields = { title, body: $('body').value.trim(), tags: parseTags($('tags').value) };
  const id = Number($('note-id').value);
  notes = id ? updateNote(notes, id, fields) : createNote(notes, fields);
  saveNotes(notes);
  resetEditor();
  render();
});

$('new').addEventListener('click', resetEditor);
$('search').addEventListener('input', render);
$('sort').addEventListener('change', render);

// Backup: export to the console-friendly textarea and import with validation.
const backup = document.createElement('section');
backup.className = 'card';
backup.innerHTML = '<h2>Backup</h2><div class="row"><button type="button" id="export">Export JSON</button><button type="button" id="import" class="secondary">Import JSON</button></div><label>Backup text <textarea id="backup" rows="5" spellcheck="false"></textarea></label><p id="backup-msg" role="status"></p>';
document.querySelector('main').append(backup); // fixed markup only: no user data in innerHTML
$('export').addEventListener('click', () => {
  $('backup').value = JSON.stringify({ version: 1, notes }, null, 2);
  $('backup-msg').textContent = 'Copy this text to keep a backup.';
});
$('import').addEventListener('click', () => {
  let data;
  try {
    data = JSON.parse($('backup').value);
  } catch {
    $('backup-msg').textContent = 'Import refused: that is not valid JSON.';
    return;
  }
  const problem = validateBackup(data);
  if (problem) {
    $('backup-msg').textContent = `Import refused: ${problem}`;
    return;
  }
  notes = data.notes;
  saveNotes(notes);
  render();
  $('backup-msg').textContent = `Imported ${notes.length} notes.`;
});

render();
