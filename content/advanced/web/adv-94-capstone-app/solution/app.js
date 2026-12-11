// app.js: the finished capstone product around the model. Everything runs in this browser.
const $ = (id) => document.querySelector(`#${id}`);
const HISTORY_KEY = 'capstone-app/history:v1'; // versioned key: change v1 if the saved shape changes
const MAX_HISTORY = 20;

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text; // never innerHTML for user data
  if (className) node.className = className;
  return node;
}

/* ---------- Model ---------- */
function validate(raw) {
  const problems = [];
  const values = {};
  for (const name of MODEL.features) {
    const text = String(raw[name] ?? '').trim();
    const [low, high] = MODEL.ranges[name];
    const value = Number(text);
    if (text === '') problems.push(`${LABELS[name]} is missing`);
    else if (!Number.isFinite(value)) problems.push(`${LABELS[name]} must be a number`);
    else if (value < low || value > high) problems.push(`${LABELS[name]} must be between ${low} and ${high}`);
    else values[name] = value;
  }
  return { problems, values };
}

function predict(values) {
  let node = MODEL.tree;
  const path = [];
  while (!('leaf' in node)) {
    const goLeft = values[node.feature] <= node.threshold;
    path.push({ feature: node.feature, threshold: node.threshold, value: values[node.feature], answer: goLeft ? 'yes' : 'no' });
    node = goLeft ? node.left : node.right;
  }
  const pYes = node.yes / node.n;
  return { label: node.leaf, confidence: node.leaf === 'yes' ? pYes : 1 - pYes, basedOn: node.n, path };
}

/* ---------- History (browser-local, survives bad saved data) ---------- */
function loadHistory() {
  try {
    const data = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    if (!Array.isArray(data)) throw new Error('not a list');
    return data.filter((h) => h && typeof h.label === 'string' && typeof h.confidence === 'number' && h.inputs && typeof h.inputs === 'object');
  } catch {
    console.warn('Saved history was unreadable, so it was reset.');
    localStorage.removeItem(HISTORY_KEY);
    return [];
  }
}

function saveHistory(list) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, MAX_HISTORY)));
  } catch {
    $('error').textContent = 'History could not be saved (storage is full or blocked). Your prediction still worked.';
    $('error').hidden = false;
  }
}

function renderHistory() {
  const list = loadHistory();
  $('history-list').replaceChildren(
    ...(list.length
      ? list.map((h) => {
          const inputs = MODEL.features.map((f) => `${LABELS[f]}: ${h.inputs[f]}`).join(' · ');
          return el('li', `${new Date(h.time).toLocaleString()} → ${OUTCOMES[h.label] || h.label} (${Math.round(h.confidence * 100)}%) · ${inputs}`);
        })
      : [el('li', 'No predictions yet.', 'muted')]),
  );
}

$('clear-history').addEventListener('click', () => {
  if (!confirm('Delete all saved predictions from this browser?')) return;
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
});

/* ---------- Interface ---------- */
$('app-title').textContent = TITLE;
document.title = TITLE;
$('question').textContent = QUESTION;

const form = $('predict-form');
for (const name of MODEL.features) {
  const [low, high] = MODEL.ranges[name];
  const label = el('label', `${LABELS[name]} `);
  const input = el('input');
  input.id = name;
  input.inputMode = 'decimal';
  input.placeholder = `${low}–${high}`;
  label.append(input);
  form.append(label);
}
const button = el('button', 'Predict');
button.type = 'submit';
form.append(button);

function whyPanel(result) {
  const details = el('details');
  details.append(el('summary', 'Why this result?'));
  const steps = el('ol');
  for (const step of result.path) {
    const cmp = step.answer === 'yes' ? 'at most' : 'more than';
    steps.append(el('li', `${LABELS[step.feature]}: ${step.value} is ${cmp} ${step.threshold}.`));
  }
  const top = Object.entries(MODEL.importance || {})
    .sort((a, b) => b[1] - a[1])
    .map(([f, v]) => `${LABELS[f]} ${Math.round(v * 100)}%`)
    .join(', ');
  details.append(el('p', 'The model asked these questions, in order:'), steps);
  if (top) details.append(el('p', `Most important features overall: ${top}.`, 'note'));
  return details;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const raw = Object.fromEntries(MODEL.features.map((f) => [f, $(f).value]));
  const { problems, values } = validate(raw);
  $('error').textContent = problems.join('; ');
  $('error').hidden = problems.length === 0;
  if (problems.length) {
    $('result').hidden = true;
    return;
  }
  const result = predict(values);
  $('result').className = `card result ${result.label}`;
  $('result').replaceChildren(
    el('h2', OUTCOMES[result.label] || result.label),
    el('p', `${Math.round(result.confidence * 100)}% of the ${result.basedOn} most similar training examples had this result.`),
    whyPanel(result),
    el('p', 'This is a prediction from a small model trained on sample data. It can be wrong. A person should make any real decision.', 'note'),
  );
  $('result').hidden = false;
  saveHistory([{ time: Date.now(), inputs: values, label: result.label, confidence: result.confidence }, ...loadHistory()]);
  console.log('prediction', result.label, result.confidence.toFixed(2));
});

/* ---------- About the model (model card) ---------- */
function renderModelCard() {
  $('model-card').replaceChildren(
    el('p', `Version ${MODEL.version}. Trained on: ${MODEL.trained_on}.`),
    el('p', `Accuracy on test examples it never saw: ${Math.round(MODEL.test_accuracy * 100)}%.`),
    el('p', `Inputs: ${MODEL.features.map((f) => LABELS[f]).join(', ')}.`),
    el('h3', 'Limits'),
    el('p', 'Small, invented training data. Only a few features. It knows nothing else about a person and can be confidently wrong.'),
    el('h3', 'Responsible-AI statement'),
    el('p', 'No personal data is collected; history stays in this browser and can be cleared. Results are explained, and a human makes every real decision.'),
  );
}

/* ---------- Views (hash navigation) ---------- */
const VIEWS = ['predict', 'history', 'about'];
function showView() {
  const wanted = (location.hash || '#predict').slice(1);
  const view = VIEWS.includes(wanted) ? wanted : 'predict';
  for (const name of VIEWS) {
    $(`view-${name}`).hidden = name !== view;
    const link = document.querySelector(`nav a[href="#${name}"]`);
    if (name === view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (view === 'history') renderHistory();
  if (view === 'about') renderModelCard();
}
window.addEventListener('hashchange', showView);
showView();
