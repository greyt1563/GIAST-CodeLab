// Spans are not buttons: you cannot Tab to them or press Enter on them.
document.querySelector('#save').addEventListener('click', () => {
  const name = document.querySelector('#name').value;
  console.log('saved', name); // the user sees no feedback at all
});
document.querySelector('#reset').addEventListener('click', () => {
  console.log('everything deleted'); // a dangerous action with no warning, next to Save
});
