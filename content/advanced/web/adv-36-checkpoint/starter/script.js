const members = [
  { name: 'Ana', points: 42 },
  { name: 'Ben', points: 17 },
  { name: 'Chen', points: 58 },
  { name: 'Dara', points: 33 },
  { name: 'Eli', points: 49 },
];

// Show every member as a card (textContent keeps the names safe as plain text).
const cards = document.querySelector('#cards');
for (const m of members) {
  const card = document.createElement('article');
  card.className = 'card';
  card.textContent = `${m.name}: ${m.points} points`;
  cards.append(card);
}

// Top 3 by points (should be Chen, Eli, Ana).
const top3 = members.sort((a, b) => a.points - b.points).slice(0, 3);
console.log('Top 3:', top3.map((m) => m.name).join(', '));
