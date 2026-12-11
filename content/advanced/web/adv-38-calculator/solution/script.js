const display = document.querySelector('#display');
let current = '';
let stored = null;
let operator = null;

function show(text) {
  display.textContent = text;
}

function calculate(a, op, b) {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '*') return a * b;
  if (op === '/') return b === 0 ? 'Cannot divide by 0' : a / b;
  return b;
}

const tidy = (n) => (typeof n === 'number' ? String(Math.round(n * 1e10) / 1e10) : n);

function press(key) {
  if (/^[0-9]$/.test(key)) {
    current += key;
    show(current);
  } else if (key === '.') {
    if (!current.includes('.')) {
      current = (current || '0') + '.';
      show(current);
    }
  } else if (key === 'Backspace') {
    current = current.slice(0, -1);
    show(current || '0');
  } else if (key === 'C') {
    current = '';
    stored = null;
    operator = null;
    show('0');
  } else if ('+-*/'.includes(key)) {
    if (current === '' && stored !== null) {
      operator = key; // change your mind about the operator
      return;
    }
    stored = Number(current);
    operator = key;
    current = '';
  } else if (key === '=') {
    if (stored === null || operator === null || current === '') return; // nothing to calculate yet
    const result = tidy(calculate(stored, operator, Number(current)));
    show(result);
    current = Number.isNaN(Number(result)) ? '' : result;
    stored = null;
    operator = null;
  }
}

document.querySelector('#keys').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) press(button.dataset.key);
});

document.addEventListener('keydown', (event) => {
  const map = { Enter: '=', '=': '=', Escape: 'C', Backspace: 'Backspace' };
  const key = map[event.key] ?? event.key;
  if (/^[0-9.+\-*/=C]$/.test(key) || key === 'Backspace') {
    event.preventDefault();
    press(key);
  }
});
console.log('Calculator ready: click the buttons or type 12*3 then Enter.');
