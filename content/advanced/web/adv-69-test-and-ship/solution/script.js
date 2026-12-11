let members = [
  { name: 'Ana', age: 13 },
  { name: 'Ben', age: 12 },
  { name: 'Chen', age: 14 },
];

function render() {
  const by = document.querySelector('#sort').value;
  // Bug 2 fixed: the comparison put the OLDEST first although the label says youngest first.
  const sorted = [...members].sort((a, b) => (by === 'age' ? a.age - b.age || a.name.localeCompare(b.name) : a.name.localeCompare(b.name)));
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
  document.querySelector('#count').textContent = `${members.length} member${members.length === 1 ? '' : 's'}`;
}

document.querySelector('#join').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.querySelector('#name').value.trim();
  const ageText = document.querySelector('#age').value;
  const age = Number(ageText); // Improvement: store ages as numbers and give a clear message for an empty age
  let error = '';
  if (!name) error = 'Enter a first name.';
  else if (ageText === '' || !Number.isInteger(age)) error = 'Enter your age as a whole number.';
  else if (age < 11 || age > 16) error = 'Members must be 11 to 16.';
  // Bug 1 fixed: "ana" and "Ana" counted as different people.
  else if (members.some((m) => m.name.toLowerCase() === name.toLowerCase())) error = `${name} has already joined.`;
  document.querySelector('#error').textContent = error;
  if (error) return;
  members = [...members, { name, age }];
  render();
  event.target.reset();
});

document.querySelector('#sort').addEventListener('change', render);
render();
