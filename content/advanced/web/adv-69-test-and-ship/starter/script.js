let members = [
  { name: 'Ana', age: 13 },
  { name: 'Ben', age: 12 },
  { name: 'Chen', age: 14 },
];

function render() {
  const by = document.querySelector('#sort').value;
  const sorted = [...members].sort((a, b) => (by === 'age' ? (a.age > b.age ? -1 : 1) : a.name.localeCompare(b.name)));
  document.querySelector('#members').replaceChildren(
    ...sorted.map((m) => {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.className = 'grow member-name';
      span.textContent = `${m.name} (${m.age})`;
      li.append(span);
      return li;
    }),
  );
  document.querySelector('#count').textContent = `${members.length} members`;
}

document.querySelector('#join').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.querySelector('#name').value.trim();
  const age = document.querySelector('#age').value;
  let error = '';
  if (!name) error = 'Enter a first name.';
  else if (age < 11 || age > 16) error = 'Members must be 11 to 16.';
  else if (members.some((m) => m.name === name)) error = `${name} has already joined.`;
  document.querySelector('#error').textContent = error;
  if (error) return;
  members = [...members, { name, age }];
  render();
  event.target.reset();
});

document.querySelector('#sort').addEventListener('change', render);
render();
