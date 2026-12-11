const expenses = [];
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; // local date

// Validators: value in, message out ('' means valid). Easy to test on their own.
const validators = {
  amount(value) {
    if (value.trim() === '') return 'Enter an amount.';
    const n = Number(value);
    if (!Number.isFinite(n)) return 'The amount must be a number, e.g. 4.50';
    if (n <= 0) return 'The amount must be more than 0.';
    if (n > 10000) return 'That looks too big. The maximum is $10,000.';
    if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) return 'Use at most 2 decimal places.';
    return '';
  },
  category(value) {
    return value ? '' : 'Choose a category.';
  },
  date(value) {
    if (!value) return 'Choose a date.';
    if (value > today) return 'The date cannot be in the future.';
    return '';
  },
};

function check(showMessages) {
  let valid = true;
  for (const field of Object.keys(validators)) {
    const input = document.querySelector(`#${field}`);
    const message = validators[field](input.value);
    if (message) valid = false;
    if (showMessages || input.dataset.touched) {
      document.querySelector(`#${field}-error`).textContent = message;
      input.setAttribute('aria-invalid', String(Boolean(message)));
    }
  }
  document.querySelector('#save').disabled = !valid;
  return valid;
}

const form = document.querySelector('#expense');
form.addEventListener('input', (event) => {
  event.target.dataset.touched = 'yes';
  check(false);
});
form.addEventListener('change', (event) => {
  event.target.dataset.touched = 'yes';
  check(false);
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!check(true)) return;
  expenses.push({
    amount: Number(document.querySelector('#amount').value),
    category: document.querySelector('#category').value,
    date: document.querySelector('#date').value,
    note: document.querySelector('#note').value.trim(),
  });
  form.reset();
  form.querySelectorAll('[data-touched]').forEach((el) => delete el.dataset.touched);
  check(false);
  render();
});

function render() {
  // textContent shows user text as text, so "<img onerror=…>" is harmless.
  document.querySelector('#list').replaceChildren(
    ...expenses.map((e) => {
      const li = document.createElement('li');
      li.textContent = `$${e.amount.toFixed(2)} · ${e.category} · ${e.date}${e.note ? ' · ' + e.note : ''}`;
      return li;
    }),
  );
}

check(false);
