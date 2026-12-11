let sales = [];

async function main() {
  try {
    const response = await fetch('sales.json');
    sales = await response.json();
  } catch (err) {
    document.querySelector('#cards').textContent = `Could not read sales.json: ${err.message}`;
    return;
  }
  document.querySelector('#month').addEventListener('change', draw);
  draw();
}

function summarise(rows) {
  const total = rows.reduce((sum, s) => sum + s.amount, 0);
  const months = new Set(rows.map((s) => s.month)).size;
  const byCategory = {};
  for (const s of rows) byCategory[s.category] = (byCategory[s.category] || 0) + s.amount;
  const best = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];
  return { total, months, byCategory, best, count: rows.length, perMonth: months ? total / months : 0 };
}

function draw() {
  const month = document.querySelector('#month').value;
  const rows = month ? sales.filter((s) => s.month === month) : sales;
  const sum = summarise(rows);

  const cards = document.querySelector('#cards');
  cards.replaceChildren();
  addCard('Total sales', `$${sum.total}`);
  addCard('Average per month', `$${Math.round(sum.perMonth)}`);
  addCard('Best category', sum.best ? `${sum.best[0]}` : '—');
  addCard('Number of sales', String(sum.count));

  const bars = document.querySelector('#bars');
  bars.replaceChildren();
  const max = Math.max(0, ...Object.values(sum.byCategory));
  for (const [cat, amount] of Object.entries(sum.byCategory)) {
    const row = document.createElement('div');
    row.className = 'bar-row';
    const name = document.createElement('span');
    name.textContent = cat;
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.width = `${max ? (amount / max) * 100 : 0}%`;
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', `${cat}: $${amount}`);
    const val = document.createElement('span');
    val.textContent = `$${amount}`;
    row.append(name, bar, val);
    bars.append(row);
  }
  if (!rows.length) bars.textContent = 'No sales for this selection.';

  const tbody = document.querySelector('#table tbody');
  tbody.replaceChildren();
  for (const s of rows) {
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
