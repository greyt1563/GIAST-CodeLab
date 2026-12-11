// DATA layer: the only file that reads or writes localStorage.
const KEY = 'habit-tracker:v1';

export function loadHabits() {
  // TODO 1: read KEY from localStorage, JSON.parse it and return the array.
  //         Return [] when nothing is saved yet or the saved text is broken (use try/catch).
  return [];
}

export function saveHabits(habits) {
  // TODO 2: turn the array into JSON text and save it under KEY.
  console.log('saveHabits is not written yet', habits.length);
}
