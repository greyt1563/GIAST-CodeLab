const BASE = 'https://api.example.com';
const result = document.querySelector('#result');

async function getWeather(city) {
  const url = `${BASE}/weather?city=${encodeURIComponent(city)}`;
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function render(data) {
  result.replaceChildren();
  const now = el('section', 'now');
  now.append(
    el('h2', '', `${data.city}, ${data.country}`),
    el('p', 'temp', `${data.temperature}°C`),
    el('p', '', `${data.condition} · wind ${data.wind} km/h`),
  );
  const days = el('div', 'days');
  for (const d of data.forecast) {
    const card = el('article', 'day');
    card.append(el('strong', '', d.day), el('p', '', d.condition), el('p', '', `${d.high}° / ${d.low}°`));
    days.append(card);
  }
  result.append(now, days);
}

function showError(message) {
  result.replaceChildren(el('p', 'error', message));
}

document.querySelector('#search').addEventListener('submit', async (event) => {
  event.preventDefault();
  const city = document.querySelector('#city').value.trim();
  if (!city) {
    showError('Please type a city.');
    return;
  }
  result.replaceChildren(el('p', '', 'Loading…'));
  try {
    render(await getWeather(city));
  } catch (err) {
    showError(err.message);
  }
});
