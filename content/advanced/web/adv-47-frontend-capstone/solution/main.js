import { searchCountries } from './api.js';
import { countryCard } from './ui.js';

const results = document.querySelector('#results');
const state = document.querySelector('#state');
const sortSelect = document.createElement('select');
sortSelect.id = 'sort';
sortSelect.setAttribute('aria-label', 'Sort by');
for (const [value, label] of [['name', 'Sort: name'], ['population', 'Sort: population']]) {
  const o = document.createElement('option');
  o.value = value;
  o.textContent = label;
  sortSelect.append(o);
}
document.querySelector('#search').append(sortSelect);
let last = [];

function show() {
  const by = sortSelect.value;
  const list = [...last].sort((a, b) => (by === 'name' ? a.name.localeCompare(b.name) : b.population - a.population));
  results.replaceChildren(...list.map(countryCard));
  state.textContent = list.length ? `${list.length} countries` : 'No countries match. Check the spelling or choose "All" regions.';
}

document.querySelector('#search').addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = document.querySelector('#name').value.trim().slice(0, 40);
  const region = document.querySelector('#region').value;
  state.textContent = 'Loading…';
  try {
    last = await searchCountries(name, region);
    show();
  } catch (err) {
    last = [];
    results.replaceChildren();
    state.textContent = `Something went wrong: ${err.message}. Please try again.`;
  }
});
sortSelect.addEventListener('change', show);

// Dark mode, remembered between visits
const theme = document.querySelector('#theme');
function applyTheme(dark) {
  document.body.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', String(dark));
  theme.textContent = dark ? '☀️' : '🌙';
  theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}
applyTheme(localStorage.getItem('theme') === 'dark');
theme.addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark');
  localStorage.setItem('theme', dark ? 'dark' : 'light');
  applyTheme(dark);
});
