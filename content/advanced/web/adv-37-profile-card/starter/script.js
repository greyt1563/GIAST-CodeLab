// Week 37: the DOM. JavaScript can find any element and change it.
const profile = {
  name: 'Alex',
  role: 'Junior web developer',
  skills: ['HTML', 'CSS', 'JavaScript', 'Python'],
};

// 1. Select elements (like CSS selectors).
const nameEl = document.querySelector('#name');
const roleEl = document.querySelector('#role');
const skillsEl = document.querySelector('#skills');

// 2. Change their text. textContent treats data as plain text, which is SAFE:
//    innerHTML would run any HTML hidden inside the data.
nameEl.textContent = profile.name;
roleEl.textContent = profile.role;

// 3. Create elements from data.
for (const skill of profile.skills) {
  const li = document.createElement('li');
  li.textContent = skill;
  skillsEl.append(li);
}

// YOUR TURN
// 4. Make the toggle button add/remove the "dark" class on the card (classList.toggle).
// 5. Highlight every second skill with classList.add('highlight') (querySelectorAll + a loop).
// 6. Assignment: generate a "Weekly Planner" of 7 day-cards from an array of day names.
