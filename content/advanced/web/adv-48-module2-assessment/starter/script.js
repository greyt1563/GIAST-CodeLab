const BASE = 'https://api.example.com';
const state = document.querySelector('#state');

async function loadPosts() {
  state.textContent = 'Loading…';
  try {
    const response = await fetch(`${BASE}/post`);
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const posts = await response.json();
    const list = document.querySelector('.post-list');
    for (const post of posts) {
      const li = document.createElement('li');
      li.textContent = post.title;
      list.append(li);
    }
    state.textContent = `${posts.length} posts`;
  } catch (err) {
    state.textContent = `Could not load posts: ${err.message}`;
    console.error(err.message);
  }
}

loadPosts();
