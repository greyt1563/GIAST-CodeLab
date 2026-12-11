// storage.js: the ONLY place that touches localStorage.
// Never store passwords, tokens or private details in the browser: any script on the site can read them.
const STORAGE_KEY = 'study-tasks';
const DATA_VERSION = 1;

function saveState(tasks) {
  // A version field lets a future app update recognise (and upgrade) old saves.
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: DATA_VERSION, tasks }));
}

function loadState() {
  const text = localStorage.getItem(STORAGE_KEY);
  // TODO 1: missing → return [] ; broken JSON → return [] and log a warning (try/catch);
  //         wrong shape (no tasks array) → return [].
  return JSON.parse(text).tasks;
}

// TODO 2: validateBackup(data) returns '' when data looks like
//         { version: 1, tasks: [ { id: number, text: string, done: boolean } ] }
//         or a clear message saying what is wrong.
