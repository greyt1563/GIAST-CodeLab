const KEY = 'expenses:v1';
const BUDGET = 150; // monthly budget in dollars

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
let expenses = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(expenses));
const money = (n) => `$${n.toFixed(2)}`;

function validate(amountText, date) {
  const amount = Number(amountText);
  if (amountText.trim() === '' || !Number.isFinite(amount)) return 'Enter an amount as a number.';
  if (amount <= 0) return 'The amount must be more than 0.';
  if (amount > 5000) return 'That is more than $5,000. Check the amount.';
  if (!date) return 'Choose a date.';
  return '';
}

function categoryTotals() {
  // TODO 1: return an object like { Food: 42.5, Transport: 18 } using reduce.
  return {};
}

function render() {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  document.querySelector('#total').textContent = `Total: ${money(total)} from ${expenses.length} expenses`;
  // TODO 2: for each category show "Food $37.00 (31%)" and a .bar whose width is its share.
  // TODO 3 (improve): when the total reaches 80% of BUDGET, show a warning in #budget-msg.
  // TODO 4: show the average spent per day (total ÷ number of different dates).
  document.querySelector('#list').replaceChildren(
    ...[...expenses]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((e) => {
        const li = document.createElement('li');
        li.textContent = `${e.date} · ${e.category} · ${money(e.amount)}`;
        return li;
      }),
  );
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const amountText = document.querySelector('#amount').value;
  const date = document.querySelector('#date').value;
  const error = validate(amountText, date);
  document.querySelector('#error').textContent = error;
  if (error) return;
  expenses = [...expenses, { id: Date.now(), amount: Math.round(Number(amountText) * 100) / 100, category: document.querySelector('#category').value, date }];
  save();
  render();
  event.target.reset();
});

const SAMPLE = [
  ['2026-03-02', 'Food', 6.5], ['2026-03-03', 'Transport', 4], ['2026-03-05', 'Fun', 12], ['2026-03-07', 'Food', 8.25],
  ['2026-03-10', 'School', 15], ['2026-03-12', 'Food', 5.75], ['2026-03-15', 'Fun', 20], ['2026-03-18', 'Transport', 4],
  ['2026-03-21', 'Food', 9.5], ['2026-03-24', 'School', 7.5], ['2026-03-27', 'Fun', 18], ['2026-03-30', 'Food', 7],
];
document.querySelector('#sample').addEventListener('click', () => {
  expenses = SAMPLE.map(([date, category, amount], i) => ({ id: i + 1, date, category, amount }));
  save();
  render();
});

render();
