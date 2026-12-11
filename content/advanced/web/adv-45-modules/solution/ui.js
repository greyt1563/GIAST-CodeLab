// ui.js: all DOM code lives here.
const $ = (sel) => document.querySelector(sel);

export function renderQuestion(question, index, total, onChoose) {
  $('#progress').textContent = `Question ${index + 1} of ${total}`;
  $('#question').textContent = question.q;
  const box = $('#choices');
  box.replaceChildren();
  question.choices.forEach((text, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.addEventListener('click', () => onChoose(i));
    box.append(b);
  });
}

export function renderScore(text) {
  $('#choices').replaceChildren();
  $('#question').textContent = 'Finished!';
  $('#score').textContent = text;
}
