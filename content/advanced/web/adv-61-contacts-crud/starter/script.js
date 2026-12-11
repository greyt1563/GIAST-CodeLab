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
  // TODO 4: put the contact's values in the form, store its id in #edit-id,
  //         change the button text to "Save changes" and show Cancel.
  console.log('Edit is not written yet:', contact.name);
}

function render() {
  const shown = readContacts(contacts, field('search').value);
  field('count').textContent = `${shown.length} of ${contacts.length} contacts`;
  field('contacts').replaceChildren(
    ...shown.map((c) => {
      const li = document.createElement('li');
      const info = document.createElement('span');
      info.className = 'grow';
      info.textContent = `${c.name} · ${c.phone || 'no phone'} · ${c.email || 'no email'}`;
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'secondary';
      edit.textContent = 'Edit';
      edit.setAttribute('aria-label', `Edit ${c.name}`);
      edit.addEventListener('click', () => startEdit(c));
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'secondary';
      del.textContent = 'Delete';
      del.setAttribute('aria-label', `Delete ${c.name}`);
      del.addEventListener('click', () => {
        // TODO 5: ask confirm(`Delete ${c.name}?`) first.
        contacts = deleteContact(contacts, c.id);
        render();
      });
      li.append(info, edit, del);
      return li;
    }),
  );
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = { name: field('name').value.trim(), phone: field('phone').value.trim(), email: field('email').value.trim() };
  const error = validate(fields);
  field('error').textContent = error;
  if (error) return;
  contacts = createContact(contacts, fields);
  form.reset();
  render();
});

field('search').addEventListener('input', render);
render();
