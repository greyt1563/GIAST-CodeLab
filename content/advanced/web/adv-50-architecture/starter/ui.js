// INTERFACE layer: turns data into elements.

export function renderHabits(listEl, habits) {
  listEl.replaceChildren();
  // TODO 5: create an <li> for each habit with its name (use textContent) and append it.
}

export function renderSummary(summaryEl, habits) {
  summaryEl.textContent = habits.length === 1 ? '1 habit' : `${habits.length} habits`;
}
