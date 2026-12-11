// main.js: wires data, logic and UI together.
import { questions } from './data.js';
import { isCorrect, percent } from './logic.js';
import { renderQuestion, renderScore } from './ui.js';

let index = 0;
let score = 0;

function next() {
  renderQuestion(questions[index], index, questions.length, (choice) => {
    if (isCorrect(questions[index], choice)) score++;
    index++;
    if (index < questions.length) next();
    else renderScore(`Score: ${score}/${questions.length} (${percent(score, questions.length)}%)`);
  });
}

next();
console.log('Quiz loaded with', questions.length, 'questions');
