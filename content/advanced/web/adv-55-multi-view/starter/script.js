const tasks = [
  { title: 'Maths worksheet', subject: 'Maths' },
  { title: 'Science notes', subject: 'Science' },
];

// Reusable component: data in, element out.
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

// Router: the URL hash decides which view is shown, so Back and refresh keep working.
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
  tasks.push({ title: input.value.trim(), subject: 'General' });
  input.value = '';
  location.hash = '#/home';
});

window.addEventListener('hashchange', router);
router();

// ASSIGNMENT: add a #/settings view with a Light / Dark theme choice that is
// remembered between visits (localStorage) and applied as body.dark.
