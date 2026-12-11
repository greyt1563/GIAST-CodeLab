// data.js: the four CRUD functions. No DOM code here.
// Every function returns a NEW array, so the old one is never changed by accident.

let nextId = 4;

function createContact(contacts, fields) {
  return [...contacts, { id: nextId++, favourite: false, ...fields }];
}

function readContacts(contacts, search = '') {
  const term = search.trim().toLowerCase();
  const found = term
    ? contacts.filter((c) => [c.name, c.phone, c.email].some((v) => (v || '').toLowerCase().includes(term)))
    : contacts;
  // Favourites first, then A–Z.
  return [...found].sort((a, b) => Number(Boolean(b.favourite)) - Number(Boolean(a.favourite)) || a.name.localeCompare(b.name));
}

function updateContact(contacts, id, fields) {
  return contacts.map((c) => (c.id === id ? { ...c, ...fields, id } : c));
}

function deleteContact(contacts, id) {
  return contacts.filter((c) => c.id !== id);
}

const SAMPLE_CONTACTS = [
  { id: 1, name: 'Ana Lopez', phone: '555-0101', email: 'ana@example.com', favourite: false },
  { id: 2, name: 'Ben Okafor', phone: '555-0102', email: 'ben@example.com', favourite: true },
  { id: 3, name: 'Chen Wei', phone: '555-0103', email: 'chen@example.com', favourite: false },
];

// Quick self-tests for each CRUD function (shown in the Console).
(function testCrud() {
  let list = createContact([], { name: 'Test' });
  console.assert(list.length === 1, 'create adds one contact');
  const id = list[0].id;
  list = updateContact(list, id, { name: 'Renamed' });
  console.assert(list[0].name === 'Renamed', 'update changes the name');
  console.assert(readContacts(list, 'ren').length === 1, 'read finds by part of the name');
  list = deleteContact(list, id);
  console.assert(list.length === 0, 'delete removes it');
  console.log('CRUD self-tests finished (no failed assertions above means they passed)');
})();
