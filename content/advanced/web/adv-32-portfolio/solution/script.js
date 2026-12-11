// Optional improvement: a dark-mode button (the only JavaScript on this page).
const button = document.querySelector('#theme');
button.addEventListener('click', () => {
  const dark = document.body.classList.toggle('dark');
  button.setAttribute('aria-pressed', String(dark));
  button.textContent = dark ? '☀️ Light' : '🌙 Dark';
});
