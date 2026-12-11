const tasks = [
  { title: 'Maths worksheet', subject: 'Maths' },
  { title: 'Science notes', subject: 'Science' },
];

function card(task) {
  const li = document.createElement('li');
  const title = document.createElement('strong');
  title.className = 'grow';
  title.textContent = task.title;
  const subject = document.createElement('span');
  subject.className = 'muted';
  subject.textContent = task.subject;
  li.append(title, subject);
  return li;
}

function renderHome() {
  document.querySelector('#task-list').replaceChildren(...tasks.map(card));
}
function renderStats() {
  document.querySelector('#stats').textContent = `${tasks.length} tasks planned`;
}

// Settings: the theme is remembered between visits.
const THEME_KEY = 'planner:theme';
function applyTheme(theme) {
  document.body.classList.toggle('dark', theme === 'dark');
  document.querySelectorAll('input[name="theme"]').forEach((r) => (r.checked = r.value === theme));
}
applyTheme(localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light');
document.querySelectorAll('input[name="theme"]').forEach((radio) =>
  radio.addEventListener('change', () => {
    localStorage.setItem(THEME_KEY, radio.value);
    applyTheme(radio.value);
  }),
);

function router() {
  const name = location.hash.replace('#/', '') || 'home';
  const views = document.querySelectorAll('[data-view]');
  const known = [...views].some((v) => v.dataset.view === name);
  const current = known ? name : 'home';
  views.forEach((v) => (v.hidden = v.dataset.view !== current));
  document.querySelectorAll('nav a').forEach((a) => {
    if (a.getAttribute('href') === `#/${current}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (current === 'home') renderHome();
  if (current === 'stats') renderStats();
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#title');
  const title = input.value.trim();
  if (!title) return;
  tasks.push({ title, subject: 'General' });
  input.value = '';
  location.hash = '#/home';
});

window.addEventListener('hashchange', router);
router();
