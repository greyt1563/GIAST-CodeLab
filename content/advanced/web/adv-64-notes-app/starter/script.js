// script.js: interface.
let notes = loadNotes();
const $ = (id) => document.querySelector(`#${id}`);

function render() {
  const shown = searchNotes(notes, $('search').value, $('sort').value);
  $('count').textContent = `${shown.length} of ${notes.length} notes`;
  $('notes').replaceChildren(
    ...shown.map((n) => {
      const li = document.createElement('li');
      const text = document.createElement('div');
      text.className = 'grow';
      const h = document.createElement('strong');
      h.textContent = n.title;
      const p = document.createElement('div');
      p.className = 'muted';
      p.textContent = `${n.body.slice(0, 80)}${n.body.length > 80 ? '…' : ''}`;
      const tags = document.createElement('small');
      tags.textContent = n.tags.map((t) => `#${t}`).join(' ');
      text.append(h, p, tags);
      // TODO 4: Edit (load into the form), Delete (with confirm) and 📌 Pin buttons.
      li.append(text);
      return li;
    }),
  );
}

$('editor').addEventListener('submit', (event) => {
  event.preventDefault();
  const title = $('title').value.trim();
  if (!title) {
    $('error').textContent = 'Give the note a title.';
    return;
  }
  $('error').textContent = '';
  notes = createNote(notes, { title, body: $('body').value.trim(), tags: parseTags($('tags').value) });
  saveNotes(notes);
  $('editor').reset();
  render();
});

$('new').addEventListener('click', () => $('editor').reset());
$('search').addEventListener('input', render);
$('sort').addEventListener('change', render);
render();

// TODO 5: Export / Import as JSON (reuse your Week 62 code) and test with an invalid file.
