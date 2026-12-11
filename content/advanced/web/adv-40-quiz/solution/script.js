const questions = [
  { q: 'Which tag holds the main content of a page?', choices: ['<div>', '<main>', '<section>'], answer: 1 },
  { q: 'Which CSS property makes a flex container?', choices: ['display: flex', 'flex: 1', 'position: flex'], answer: 0 },
  { q: 'What does === check?', choices: ['Value only', 'Type only', 'Value and type'], answer: 2 },
  { q: 'Which method turns a JSON string into an object?', choices: ['JSON.stringify', 'JSON.parse', 'JSON.object'], answer: 1 },
  { q: 'Which unit is relative to the root font size?', choices: ['px', 'rem', 'vh'], answer: 1 },
];
const BEST_KEY = 'quiz-best-v1';

const $ = (sel) => document.querySelector(sel);
let index = 0;
let score = 0;
let answered = false;

function bestScore() {
  const n = Number(localStorage.getItem(BEST_KEY));
  return Number.isFinite(n) ? n : 0;
}

function showOnly(id) {
  for (const s of ['#start', '#question', '#results']) $(s).hidden = s !== id;
  if (id === '#start') $('#best').textContent = bestScore() ? `Best score: ${bestScore()}%` : 'No best score yet.';
}

function renderQuestion() {
  const item = questions[index];
  answered = false;
  $('#progress').textContent = `Question ${index + 1} of ${questions.length}`;
  $('#q-text').textContent = item.q;
  $('#feedback').textContent = '';
  $('#next-btn').disabled = true;
  const box = $('#choices');
  box.replaceChildren();
  item.choices.forEach((choice, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = choice;
    b.addEventListener('click', () => choose(i));
    box.append(b);
  });
}

function choose(i) {
  if (answered) return; // ignore extra clicks
  answered = true;
  const item = questions[index];
  const buttons = [...$('#choices').children];
  buttons.forEach((b) => (b.disabled = true));
  buttons[item.answer].classList.add('correct');
  if (i === item.answer) {
    score++;
    $('#feedback').textContent = '✅ Correct!';
  } else {
    buttons[i].classList.add('wrong');
    $('#feedback').textContent = `❌ Not quite: the answer is ${item.choices[item.answer]}.`;
  }
  $('#next-btn').disabled = false;
  $('#next-btn').focus();
}

$('#start-btn').addEventListener('click', () => {
  index = 0;
  score = 0;
  showOnly('#question');
  renderQuestion();
});

$('#next-btn').addEventListener('click', () => {
  index++;
  if (index < questions.length) renderQuestion();
  else showResults();
});

$('#again-btn').addEventListener('click', () => showOnly('#start'));

function showResults() {
  showOnly('#results');
  const percent = Math.round((score / questions.length) * 100);
  const message = percent === 100 ? 'Perfect!' : percent >= 60 ? 'Well done!' : 'Keep practising!';
  let text = `You scored ${score}/${questions.length} (${percent}%). ${message}`;
  if (percent > bestScore()) {
    localStorage.setItem(BEST_KEY, String(percent));
    text += ' New best score!';
  }
  $('#score').textContent = text;
}

showOnly('#start');
