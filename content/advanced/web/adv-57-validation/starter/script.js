// This form saves ANYTHING: empty amounts, "abc", -50, a date next year…
// YOUR TASK: write validators that return an error message ('' = OK),
// show inline errors, keep Save disabled until the form is valid,
// and test it with 10 invalid entries.
const expenses = [];

document.querySelector('#expense').addEventListener('submit', (event) => {
  event.preventDefault();
  const expense = {
    amount: document.querySelector('#amount').value,
    category: document.querySelector('#category').value,
    date: document.querySelector('#date').value,
    note: document.querySelector('#note').value,
  };
  expenses.push(expense);
  render();
});

function render() {
  const list = document.querySelector('#list');
  // innerHTML with user text is dangerous: try the note <img src=x onerror=alert(1)>
  list.innerHTML = expenses.map((e) => `<li>$${e.amount} · ${e.category} · ${e.date} · ${e.note}</li>`).join('');
}
