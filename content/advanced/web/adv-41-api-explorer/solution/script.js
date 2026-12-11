const BASE = 'https://api.example.com';

const status = document.querySelector('#status');
const output = document.querySelector('#json');

document.querySelector('#form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const endpoint = document.querySelector('#endpoint').value;
  const response = await fetch(BASE + endpoint);
  status.textContent = `Status ${response.status} ${response.ok ? '(OK)' : '(problem)'}`;
  status.className = response.ok ? 'ok' : 'bad';
  const data = await response.json();
  output.textContent = JSON.stringify(data, null, 2);
  console.log('Type of the answer:', Array.isArray(data) ? 'array' : typeof data);

  if (endpoint.startsWith('/weather') && response.ok) {
    console.log('First forecast high:', data.forecast[0].high);
  }
  if (endpoint === '/users') {
    data.forEach((user) => console.log('User:', user.name));
  }
});

/* My API design: a school library
GET /books?author=Rowling   → 200 and an ARRAY of book objects
[
  {
    "id": 17,                 // number: unique id of the book
    "title": "Coding Club",   // string
    "author": "A. Writer",    // string
    "available": true,        // boolean: can it be borrowed now?
    "tags": ["coding", "kids"] // array of strings
  }
]
GET /books/99               → 404 { "error": "Book not found" }
*/
