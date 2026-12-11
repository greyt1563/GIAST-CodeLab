// Week 41: JSON and web APIs.
// An API is a "menu" of requests a service accepts. Each request goes to an
// ENDPOINT (a URL); the answer has a STATUS CODE and usually a JSON body.
//   200 OK · 201 Created · 400 Bad request · 404 Not found · 500 Server error
const BASE = 'https://api.example.com'; // CodeLab's mock API: practice data only

const status = document.querySelector('#status');
const output = document.querySelector('#json');

document.querySelector('#form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const endpoint = document.querySelector('#endpoint').value;
  const response = await fetch(BASE + endpoint);
  status.textContent = `Status ${response.status} ${response.ok ? '(OK)' : '(problem)'}`;
  status.className = response.ok ? 'ok' : 'bad';
  const data = await response.json();
  output.textContent = JSON.stringify(data, null, 2); // pretty-print with 2 spaces
  console.log('Type of the answer:', Array.isArray(data) ? 'array' : typeof data);
});

// YOUR TURN
// 1. Send each request. Which ones return an object, which an array?
// 2. For /weather?city=Paris, log ONLY data.forecast[0].high (nested access).
// 3. For /users, log each user's name with forEach.
// 4. Write (as a comment) a sample JSON response for an API of your own design,
//    e.g. a "school library" API with GET /books?author=…, and label each field.
