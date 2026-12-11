// ui.js: turns data into elements. textContent keeps data safe.
export function countryCard(c) {
  const card = document.createElement('article');
  card.className = 'country';
  const flag = document.createElement('div');
  flag.className = 'flag';
  flag.textContent = c.flag;
  const h2 = document.createElement('h2');
  h2.textContent = c.name;
  const p = document.createElement('p');
  p.textContent = `Capital: ${c.capital} · Population: ${c.population.toLocaleString()}`;
  card.append(flag, h2, p);
  return card;
}
