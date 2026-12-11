// api.js: every network call in ONE place. To use a real Python server, change only API_BASE
// (for example to http://localhost:5000/api, with CORS enabled on the server).
const API_BASE = 'https://api.example.com/api';

async function apiRequest(method, path, body) {
  const options = { method, headers: { 'Content-Type': 'application/json' } };
  if (body !== undefined) options.body = JSON.stringify(body);
  const response = await fetch(API_BASE + path, options);
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error((data && data.error) || `Request failed (${response.status})`);
  return data;
}

function listNotes(search, sort) {
  const params = new URLSearchParams({ search, sort });
  return apiRequest('GET', `/notes?${params}`);
}

function addNote(title, tag) {
  return apiRequest('POST', '/notes', { title, tag });
}

// TODO 1: deleteNote(id) → DELETE /notes/:id
