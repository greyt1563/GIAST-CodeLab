// main.js: everything else is still mixed together here.
// YOUR TURN: refactor into
//   logic.js → export function isCorrect(question, choice) and function percent(score, total)
//   ui.js    → export function renderQuestion(question, index, total, onChoose) and renderScore(text)
//   main.js  → imports from data.js, logic.js and ui.js and only wires them together.
// The quiz must behave exactly the same afterwards.
import { questions } from './data.js';

let index = 0;
let score = 0;

function show() {
  const item = questions[index];
  document.querySelector('#progress').textContent = `Question ${index + 1} of ${questions.length}`;
  document.querySelector('#question').textContent = item.q;
  const box = document.querySelector('#choices');
  box.replaceChildren();
  item.choices.forEach((text, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.addEventListener('click', () => {
      if (i === item.answer) score++;
      index++;
      if (index < questions.length) show();
      else finish();
    });
    box.append(b);
  });
}

function finish() {
  document.querySelector('#choices').replaceChildren();
  document.querySelector('#question').textContent = 'Finished!';
  document.querySelector('#score').textContent = `Score: ${score}/${questions.length} (${Math.round((score / questions.length) * 100)}%)`;
}

show();
console.log('Quiz loaded with', questions.length, 'questions');
