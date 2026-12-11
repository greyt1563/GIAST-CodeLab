// Week 38: events. Each button press is an event; one listener on the parent
// handles all buttons ("event delegation").
const display = document.querySelector('#display');
let current = '';   // what the user is typing, e.g. "12"
let stored = null;  // the first number
let operator = null;

function show(text) {
  display.textContent = text;
}

// Our own calculation: NEVER use eval() on user input.
function calculate(a, op, b) {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '*') return a * b;
  if (op === '/') return b === 0 ? 'Cannot divide by 0' : a / b;
  return b;
}

function press(key) {
  if (/^[0-9]$/.test(key)) {
    current += key;
    show(current);
  } else if (key === 'C') {
    current = '';
    stored = null;
    operator = null;
    show('0');
  } else if ('+-*/'.includes(key)) {
    stored = Number(current);
    operator = key;
    current = '';
  } else if (key === '=') {
    const result = calculate(stored, operator, Number(current));
    show(String(result));
    current = String(result);
  }
  // YOUR TURN 1: the "." key does nothing yet. Allow ONE decimal point per number.
}

document.querySelector('#keys').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) press(button.dataset.key);
});

// YOUR TURN
// 2. Keyboard support: listen for 'keydown' on document and call press() for
//    digits, + - * /, Enter (=), Escape (C) and Backspace (delete the last digit).
// 3. BUG: press 7 + = . What happens? Make "=" do nothing if no second number was typed.
