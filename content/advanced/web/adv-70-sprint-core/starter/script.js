// ---------- data ----------
const KEY = 'my-product:v1'; // change to your product's name

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return data && data.version === 1 && Array.isArray(data.items) ? data : { version: 1, items: [] };
  } catch {
    return { version: 1, items: [] };
  }
}
let state = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(state));

// ---------- logic (no DOM) ----------
function validate(text) {
  if (!text) return 'Type something first.';
  if (state.items.some((i) => i.text.toLowerCase() === text.toLowerCase())) return 'That is already on the list.';
  return '';
}
function addItem(text) {
  const id = Math.max(0, ...state.items.map((i) => i.id)) + 1;
  state = { ...state, items: [...state.items, { id, text, created: new Date().toISOString().slice(0, 10) }] };
}
function removeItem(id) {
  state = { ...state, items: state.items.filter((i) => i.id !== id) };
}

// ---------- interface ----------
function render() {
  const list = document.querySelector('#list');
  list.replaceChildren(
    ...state.items.map((item) => {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.className = 'grow';
      span.textContent = item.text;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'secondary';
      del.textContent = 'Remove';
      del.setAttribute('aria-label', `Remove ${item.text}`);
      del.addEventListener('click', () => {
        removeItem(item.id);
        save();
        render();
      });
      li.append(span, del);
      return li;
    }),
  );
  if (!state.items.length) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = 'Nothing here yet: add your first item.';
    list.append(li);
  }
  document.querySelector('#summary').textContent = `${state.items.length} items`;
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = document.querySelector('#item').value.trim();
  const error = validate(text);
  document.querySelector('#error').textContent = error;
  if (error) return;
  addItem(text);
  save();
  render();
  event.target.reset();
});

render();
