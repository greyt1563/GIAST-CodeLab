// Week 40 project: Quiz Website. The DATA drives the page: add a question to
// the array and the quiz grows without any new HTML.
const questions = [
  { q: 'Which tag holds the main content of a page?', choices: ['<div>', '<main>', '<section>'], answer: 1 },
  { q: 'Which CSS property makes a flex container?', choices: ['display: flex', 'flex: 1', 'position: flex'], answer: 0 },
  { q: 'What does === check?', choices: ['Value only', 'Type only', 'Value and type'], answer: 2 },
  // PLAN: add at least 2 more questions here.
];

const $ = (sel) => document.querySelector(sel);
let index = 0;
let score = 0;

function showOnly(id) {
  for (const s of ['#start', '#question', '#results']) $(s).hidden = s !== id;
}

function renderQuestion() {
  const item = questions[index];
  $('#progress').textContent = `Question ${index + 1} of ${questions.length}`;
  $('#q-text').textContent = item.q;
  $('#feedback').textContent = '';
  $('#next-btn').disabled = true;
  const box = $('#choices');
  box.replaceChildren();
  item.choices.forEach((choice, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = choice; // textContent shows "<main>" as text, not as a tag
    b.addEventListener('click', () => choose(i));
    box.append(b);
  });
}

function choose(i) {
  const item = questions[index];
  const buttons = [...$('#choices').children];
  // BUILD: mark the clicked button .correct or .wrong, show feedback,
  // add 1 to score if right, and enable Next.
  // TEST & DEBUG: what happens if you click many answers quickly? Stop that!
  console.log('Chose', i, 'correct is', item.answer, buttons.length);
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
  // BUILD: show "You scored 4/5 (80%)" and a message; save the best score in localStorage.
  $('#score').textContent = `You scored ${score}/${questions.length}`;
}
