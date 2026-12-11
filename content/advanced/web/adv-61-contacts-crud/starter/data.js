// data.js: the four CRUD functions. No DOM code here.
// Every function returns a NEW array, so the old one is never changed by accident.

let nextId = 4;

function createContact(contacts, fields) {
  return [...contacts, { id: nextId++, ...fields }];
}

function readContacts(contacts, search = '') {
  const term = search.trim().toLowerCase();
  // TODO 1: return only contacts whose name, phone or email includes term (all when term is empty).
  return contacts;
}

function updateContact(contacts, id, fields) {
  // TODO 2: return a new array where the contact with this id has the new fields.
  return contacts;
}

function deleteContact(contacts, id) {
  // TODO 3: return a new array without the contact with this id.
  return contacts;
}

const SAMPLE_CONTACTS = [
  { id: 1, name: 'Ana Lopez', phone: '555-0101', email: 'ana@example.com' },
  { id: 2, name: 'Ben Okafor', phone: '555-0102', email: 'ben@example.com' },
  { id: 3, name: 'Chen Wei', phone: '555-0103', email: 'chen@example.com' },
];
