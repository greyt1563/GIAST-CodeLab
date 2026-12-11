// main.js: connects the form, the API and the UI.
import { searchCountries } from './api.js';
import { countryCard } from './ui.js';

const results = document.querySelector('#results');
const state = document.querySelector('#state');

document.querySelector('#search').addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = document.querySelector('#name').value.trim();
  const region = document.querySelector('#region').value;
  state.textContent = 'Loading…';
  try {
    const countries = await searchCountries(name, region);
    results.replaceChildren(...countries.map(countryCard));
    state.textContent = `${countries.length} countries`;
  } catch (err) {
    state.textContent = `Something went wrong: ${err.message}`;
  }
});

// YOUR CAPSTONE: choose ONE polished feature and build it well:
//  - sort by name or population   - favourites in localStorage
//  - a details view (GET /countries/:code)   - working dark mode (#theme)
// Then complete README.txt (brief + 10-scenario test checklist).
