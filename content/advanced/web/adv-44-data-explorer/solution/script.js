const BASE = 'https://api.example.com';
const FAV_KEY = 'movie-favourites-v1';
const results = document.querySelector('#results');
const state = document.querySelector('#state');
let lastMovies = [];

function loadFavs() {
  try {
    const v = JSON.parse(localStorage.getItem(FAV_KEY));
    return new Set(Array.isArray(v) ? v : []);
  } catch {
    return new Set();
  }
}
const favs = loadFavs();
const saveFavs = () => localStorage.setItem(FAV_KEY, JSON.stringify([...favs]));

async function searchMovies(term) {
  const response = await fetch(`${BASE}/movies?search=${encodeURIComponent(term)}`);
  if (!response.ok) throw new Error(`Search failed (${response.status})`);
  const data = await response.json();
  return data.results;
}

function sortMovies(movies, field) {
  const copy = [...movies];
  if (field === 'title') return copy.sort((a, b) => a.title.localeCompare(b.title));
  return copy.sort((a, b) => b[field] - a[field]); // rating and year: highest first
}

function card(movie) {
  const article = document.createElement('article');
  article.className = 'movie';
  const h2 = document.createElement('h2');
  h2.textContent = movie.title;
  const p = document.createElement('p');
  p.textContent = `${movie.year} · ${movie.genre} · ⭐ ${movie.rating}`;
  const fav = document.createElement('button');
  fav.type = 'button';
  fav.className = 'fav';
  const on = favs.has(movie.id);
  fav.setAttribute('aria-pressed', String(on));
  fav.textContent = on ? '★ Favourite' : '☆ Favourite';
  fav.addEventListener('click', () => {
    if (favs.has(movie.id)) favs.delete(movie.id);
    else favs.add(movie.id);
    saveFavs();
    show();
  });
  article.append(h2, p, fav);
  return article;
}

function show() {
  const onlyFavs = document.querySelector('#only-favs').checked;
  const list = sortMovies(lastMovies, document.querySelector('#sort').value).filter((m) => !onlyFavs || favs.has(m.id));
  results.replaceChildren(...list.map(card));
  state.textContent = list.length ? `${list.length} result(s)` : onlyFavs ? 'No favourites in these results yet.' : 'No movies match. Try "comedy" or "space".';
}

document.querySelector('#search').addEventListener('submit', async (event) => {
  event.preventDefault();
  const term = document.querySelector('#q').value.trim().slice(0, 50);
  state.textContent = 'Loading…';
  results.replaceChildren();
  try {
    lastMovies = await searchMovies(term);
    show();
  } catch (err) {
    lastMovies = [];
    state.textContent = `Sorry, the movie service could not be reached (${err.message}). Check your connection and try again.`;
  }
});
document.querySelector('#sort').addEventListener('change', show);
document.querySelector('#only-favs').addEventListener('change', show);
