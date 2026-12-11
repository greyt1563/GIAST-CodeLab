// Week 44 project: a search interface for an API.
// PLAN first: which endpoints? (GET /movies?search=…, GET /movies/:id)
// What can the user do? (search, sort, favourite) Which states? (loading, empty, error)
const BASE = 'https://api.example.com';
const results = document.querySelector('#results');
const state = document.querySelector('#state');

async function searchMovies(term) {
  const response = await fetch(`${BASE}/movies?search=${encodeURIComponent(term)}`);
  if (!response.ok) throw new Error(`Search failed (${response.status})`);
  const data = await response.json();
  return data.results;
}

function card(movie) {
  const article = document.createElement('article');
  article.className = 'movie';
  const h2 = document.createElement('h2');
  h2.textContent = movie.title;
  const p = document.createElement('p');
  p.textContent = `${movie.year} · ${movie.genre} · ⭐ ${movie.rating}`;
  article.append(h2, p);
  return article;
}

document.querySelector('#search').addEventListener('submit', async (event) => {
  event.preventDefault();
  const term = document.querySelector('#q').value.trim();
  state.textContent = 'Loading…';
  try {
    const movies = await searchMovies(term);
    // BUILD: sort by the chosen field (#sort) before showing them.
    results.replaceChildren(...movies.map(card));
    state.textContent = `${movies.length} result(s)`;
    // BUILD: an "empty" state when nothing matches.
  } catch (err) {
    state.textContent = `Sorry: ${err.message}`;
  }
});

// IMPROVE: a ☆ Favourite button on each card, saved in localStorage,
// and a "Show favourites" filter.
// TEST: search "zzz", a very long term, and switch the simulated server off by adding
//   codelab.mockServer.down = true;
// at the top of this file. Does the page explain what went wrong?
