// main.js connects the layers. Data flow: event → logic → data → interface.
import { loadHabits, saveHabits } from './storage.js';
import { addHabit } from './habits.js';
import { renderHabits, renderSummary } from './ui.js';

let habits = loadHabits();
const list = document.querySelector('#habit-list');
const summary = document.querySelector('#summary');

function refresh() {
  renderHabits(list, habits);
  renderSummary(summary, habits);
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.querySelector('#habit-name');
  const name = input.value.trim();
  if (!name) return;
  habits = addHabit(habits, name);
  saveHabits(habits);
  refresh();
  input.value = '';
});

refresh();
