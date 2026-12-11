const form = document.querySelector('#habit-form');
const msg = document.querySelector('#msg');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.querySelector('#name').value.trim();
  if (!name) {
    msg.className = 'bad';
    msg.textContent = 'Please give your habit a name.';
    document.querySelector('#name').focus();
    return;
  }
  const colour = form.elements.colour.value;
  msg.className = 'ok';
  msg.textContent = `✓ “${name}” saved.`;
  console.log('saved', { name, colour });
  form.reset();
});
form.addEventListener('reset', () => {
  msg.textContent = '';
});
