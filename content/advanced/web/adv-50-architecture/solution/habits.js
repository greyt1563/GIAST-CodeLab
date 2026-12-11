// LOGIC layer: plain functions with no DOM code.

export function createHabit(name) {
  return { id: Date.now() + Math.floor(Math.random() * 1000), name, created: new Date().toISOString().slice(0, 10) };
}

export function addHabit(habits, name) {
  return [...habits, createHabit(name)];
}
