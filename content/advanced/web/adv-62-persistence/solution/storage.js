// storage.js: the ONLY place that touches localStorage.
// Never store passwords, tokens or private details in the browser: any script on the site can read them.
const STORAGE_KEY = 'study-tasks';
const DATA_VERSION = 1;

function saveState(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: DATA_VERSION, tasks }));
}

function validateBackup(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'The backup must be a JSON object.';
  if (data.version !== DATA_VERSION) return `Unknown version ${JSON.stringify(data.version)}: this app reads version ${DATA_VERSION}.`;
  if (!Array.isArray(data.tasks)) return 'The backup has no "tasks" list.';
  for (const [i, t] of data.tasks.entries()) {
    if (!t || typeof t.id !== 'number' || typeof t.text !== 'string' || typeof t.done !== 'boolean') {
      return `Task ${i + 1} is not in the form { id: number, text: string, done: true/false }.`;
    }
    if (t.text.length > 200) return `Task ${i + 1} is longer than 200 characters.`;
  }
  return '';
}

function loadState() {
  const text = localStorage.getItem(STORAGE_KEY);
  if (text === null) return []; // first visit
  try {
    const data = JSON.parse(text);
    const problem = validateBackup(data);
    if (problem) {
      console.warn('Saved data ignored:', problem);
      return [];
    }
    return data.tasks;
  } catch {
    console.warn('Saved data was corrupted, so the app started fresh.');
    return [];
  }
}
