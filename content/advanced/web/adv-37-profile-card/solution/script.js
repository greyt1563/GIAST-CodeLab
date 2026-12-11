const profile = {
  name: 'Alex',
  role: 'Junior web developer',
  skills: ['HTML', 'CSS', 'JavaScript', 'Python'],
};

const card = document.querySelector('#card');
document.querySelector('#name').textContent = profile.name;
document.querySelector('#role').textContent = profile.role;

const skillsEl = document.querySelector('#skills');
for (const skill of profile.skills) {
  const li = document.createElement('li');
  li.textContent = skill;
  skillsEl.append(li);
}

const button = document.querySelector('#theme');
button.addEventListener('click', () => {
  const dark = card.classList.toggle('dark');
  button.textContent = dark ? 'Toggle light theme' : 'Toggle dark theme';
});

document.querySelectorAll('#skills li').forEach((li, i) => {
  if (i % 2 === 1) li.classList.add('highlight');
});

// Weekly planner generated from data
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const planner = document.createElement('section');
planner.className = 'card';
planner.style.marginLeft = '16px';
const heading = document.createElement('h2');
heading.textContent = 'Weekly planner';
planner.append(heading);
for (const day of days) {
  const p = document.createElement('p');
  p.textContent = `${day}: ${day.startsWith('S') ? 'Rest and play' : 'Code for 20 minutes'}`;
  planner.append(p);
}
document.body.append(planner);
console.log(`Created ${days.length} day cards`);
