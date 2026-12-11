// Week 43: fetch + JSON. The flow is always: build URL → fetch → check → parse → render.
const BASE = 'https://api.example.com'; // mock API (practice data)
const result = document.querySelector('#result');

async function getWeather(city) {
  // encodeURIComponent makes spaces and symbols safe in a URL ("New York" → "New%20York").
  const url = `${BASE}/weather?city=${encodeURIComponent(city)}`;
  const response = await fetch(url);
  const data = await response.json();
  return data;
}

function render(data) {
  result.replaceChildren();
  const now = document.createElement('section');
  now.className = 'now';
  const h2 = document.createElement('h2');
  h2.textContent = `${data.city}, ${data.country}`;
  const temp = document.createElement('p');
  temp.className = 'temp';
  temp.textContent = `${data.temperature}°C`;
  now.append(h2, temp);
  result.append(now);
  // YOUR TURN 3: add the wind speed and condition, then a .days grid with a card
  // for each item in data.forecast (day, high, low, condition).
}

document.querySelector('#search').addEventListener('submit', async (event) => {
  event.preventDefault();
  const city = document.querySelector('#city').value.trim();
  const data = await getWeather(city);
  render(data);
});

// YOUR TURN
// 1. Search for "Atlantis". The page shows "undefined, undefined". Why?
//    Check response.ok and throw an Error with data.error when it is false.
// 2. Empty input: show "Please type a city" without sending a request.
// 4. Show "Loading…" while waiting, and catch errors to show them in .error text.
// 5. Assignment: a Country Explorer using GET /countries?name=… (flag, capital, population).
