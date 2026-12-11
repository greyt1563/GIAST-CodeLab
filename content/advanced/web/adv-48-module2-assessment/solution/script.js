const BASE = 'https://api.example.com';
const state = document.querySelector('#state');
const list = document.querySelector('#post-list'); // Bug 2: the list has an id, not a class
let posts = [];

function render() {
  const term = document.querySelector('#filter').value.trim().toLowerCase();
  const shown = posts.filter((p) => p.title.toLowerCase().includes(term));
  list.replaceChildren(
    ...shown.map((post) => {
      const li = document.createElement('li');
      li.textContent = post.title;
      return li;
    }),
  );
  state.textContent = shown.length ? `${shown.length} of ${posts.length} posts` : 'No posts match your search.';
}

async function loadPosts() {
  state.textContent = 'Loading…';
  try {
    const response = await fetch(`${BASE}/posts`); // Bug 1: the endpoint is /posts, not /post (404)
    if (!response.ok) throw new Error(`Status ${response.status}`);
    posts = await response.json();
    render();
  } catch (err) {
    state.textContent = `Could not load posts: ${err.message}`;
  }
}

document.querySelector('#filter').addEventListener('input', render);
loadPosts();
