// main.js: form -> POST /predict -> result card, with a "why this result?" panel (the assignment).
const API = 'https://api.example.com';
const $ = (id) => document.querySelector(`#${id}`);
// (server.js already declares LABELS: classic scripts share one global scope, so this needs its own name.)
const FIELD_LABELS = { study_hours: 'study hours', attendance: 'attendance', practice: 'practice quizzes' };

$('server-off').addEventListener('change', (e) => {
  codelab.mockServer.down = e.target.checked; // simulate the server being unavailable
});

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text; // textContent: user input is never treated as HTML
  if (className) node.className = className;
  return node;
}

function showError(message) {
  $('error').textContent = message;
  $('error').hidden = !message;
}

async function predict(input) {
  let response;
  try {
    response = await fetch(`${API}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
  } catch {
    throw new Error('The prediction service is not available. Try again later.');
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || `The server answered ${response.status}.`);
  return body;
}

function confidenceWords(c) {
  if (c >= 0.9) return 'very similar students almost always had this result';
  if (c >= 0.7) return 'most similar students had this result';
  return 'similar students were mixed, so this is a weak guess';
}

function showResult(result) {
  const card = $('result');
  card.className = `card result ${result.passed}`;
  const why = el('details');
  why.append(el('summary', 'Why this result?'));
  const steps = el('ol');
  for (const step of result.path) {
    const name = FIELD_LABELS[step.feature];
    const cmp = step.answer === 'yes' ? 'at most' : 'more than';
    steps.append(el('li', `Your ${name} (${step.value}) is ${cmp} ${step.threshold}.`));
  }
  why.append(el('p', 'The model asked these questions, in order:'), steps);
  why.append(el('p', 'Features that matter most to this model overall: study hours (64%), practice quizzes (27%), attendance (9%).', 'note'));

  card.replaceChildren(
    el('h2', result.passed === 'yes' ? 'Likely to pass' : 'Likely not to pass'),
    el('p', `${Math.round(result.confidence * 100)}% of the ${result.based_on} most similar training students had this result: ${confidenceWords(result.confidence)}.`),
    why,
    el('p', `Model ${result.model_version} · trained on invented data · right for 67% of test students. It can be wrong: talk to a teacher, not a model, about your real progress.`, 'note'),
  );
  card.hidden = false;
}

$('predict-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = {
    study_hours: $('study_hours').value.trim(),
    attendance: $('attendance').value.trim(),
    practice: $('practice').value.trim(),
  };
  showError('');
  $('result').hidden = true;
  $('status').textContent = 'Predicting…';
  $('go').disabled = true;
  try {
    const result = await predict(input);
    showResult(result);
    $('status').textContent = '';
    console.log('prediction', result.passed, result.confidence);
  } catch (err) {
    $('status').textContent = '';
    showError(err.message);
  } finally {
    $('go').disabled = false;
  }
});
