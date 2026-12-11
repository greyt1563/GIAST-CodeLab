// Week 46 project: turn raw data into a dashboard.
// fetch('sales.json') reads the project's own data file (no internet needed).
async function main() {
  const response = await fetch('sales.json');
  const sales = await response.json();

  // 1. Key numbers
  const total = sales.reduce((sum, s) => sum + s.amount, 0);
  addCard('Total sales', `$${total}`);
  // BUILD: average per month, best category, number of sales → 4 cards

  // 2. Totals per category (an object used like a Python dictionary)
  const byCategory = {};
  for (const s of sales) byCategory[s.category] = (byCategory[s.category] || 0) + s.amount;
  console.log('By category:', byCategory);
  // BUILD: a bar for each category whose width is its PERCENTAGE of the biggest total.

  // 3. Table
  const tbody = document.querySelector('#table tbody');
  for (const s of sales) {
    const tr = document.createElement('tr');
    for (const v of [s.month, s.category, s.amount]) {
      const td = document.createElement('td');
      td.textContent = v;
      tr.append(td);
    }
    tbody.append(tr);
  }
}

function addCard(label, value) {
  const card = document.createElement('article');
  card.className = 'card';
  const l = document.createElement('p');
  l.className = 'label';
  l.textContent = label;
  const v = document.createElement('p');
  v.className = 'value';
  v.textContent = value;
  card.append(l, v);
  document.querySelector('#cards').append(card);
}

main();
// IMPROVE: a month filter (All / Jan / Feb / Mar) that re-draws every card, bar and row.
// TEST: check the numbers by hand; what happens with an empty sales array?
