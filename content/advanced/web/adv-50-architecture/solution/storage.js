// DATA layer: the only file that reads or writes localStorage.
const KEY = 'habit-tracker:v1';

export function loadHabits() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return []; // broken text: start fresh instead of crashing
  }
}

export function saveHabits(habits) {
  localStorage.setItem(KEY, JSON.stringify(habits));
}
