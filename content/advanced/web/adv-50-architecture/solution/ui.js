// INTERFACE layer: turns data into elements.

export function renderHabits(listEl, habits) {
  listEl.replaceChildren(
    ...habits.map((habit) => {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.className = 'grow';
      name.textContent = habit.name;
      const since = document.createElement('small');
      since.className = 'muted';
      since.textContent = `since ${habit.created}`;
      li.append(name, since);
      return li;
    }),
  );
}

export function renderSummary(summaryEl, habits) {
  summaryEl.textContent = habits.length === 1 ? '1 habit' : `${habits.length} habits`;
}
