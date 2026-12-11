// script.js: interface. Reads the form, calls data.js, renders.
let contacts = SAMPLE_CONTACTS;

const form = document.querySelector('#contact-form');
const field = (id) => document.querySelector(`#${id}`);

function validate({ name, email }) {
  if (!name) return 'A contact needs a name.';
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return 'That email does not look right.';
  return '';
}

function startEdit(contact) {
  field('edit-id').value = contact.id;
  field('name').value = contact.name;
  field('phone').value = contact.phone || '';
  field('email').value = contact.email || '';
  field('submit').textContent = 'Save changes';
  field('cancel').hidden = false;
  field('name').focus();
}

function stopEdit() {
  form.reset();
  field('edit-id').value = '';
  field('submit').textContent = 'Add contact';
  field('cancel').hidden = true;
  field('error').textContent = '';
}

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
  const shown = readContacts(contacts, field('search').value);
  field('count').textContent = `${shown.length} of ${contacts.length} contacts`;
  field('contacts').replaceChildren(
    ...shown.map((c) => {
      const li = document.createElement('li');
      const info = document.createElement('span');
      info.className = 'grow';
      info.textContent = `${c.favourite ? '★ ' : ''}${c.name} · ${c.phone || 'no phone'} · ${c.email || 'no email'}`;
      const fav = button(c.favourite ? '★' : '☆', `${c.favourite ? 'Remove' : 'Add'} ${c.name} ${c.favourite ? 'from' : 'to'} favourites`, () => {
        contacts = updateContact(contacts, c.id, { favourite: !c.favourite });
        render();
      });
      fav.setAttribute('aria-pressed', String(Boolean(c.favourite)));
      const edit = button('Edit', `Edit ${c.name}`, () => startEdit(c));
      const del = button('Delete', `Delete ${c.name}`, () => {
        if (!confirm(`Delete ${c.name}?`)) return;
        contacts = deleteContact(contacts, c.id);
        if (Number(field('edit-id').value) === c.id) stopEdit();
        render();
      });
      li.append(info, fav, edit, del);
      return li;
    }),
  );
  if (!shown.length) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = contacts.length ? 'No contacts match your search.' : 'No contacts yet.';
    field('contacts').append(li);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = { name: field('name').value.trim(), phone: field('phone').value.trim(), email: field('email').value.trim() };
  const error = validate(fields);
  field('error').textContent = error;
  if (error) return;
  const editId = Number(field('edit-id').value);
  contacts = editId ? updateContact(contacts, editId, fields) : createContact(contacts, fields);
  stopEdit();
  render();
});

field('cancel').addEventListener('click', stopEdit);
field('search').addEventListener('input', render);
render();
