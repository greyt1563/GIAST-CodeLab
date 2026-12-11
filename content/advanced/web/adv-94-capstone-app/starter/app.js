// app.js: a small product around your model. Everything runs in this browser.
const $ = (id) => document.querySelector(`#${id}`);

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
  );
  $('result').hidden = false;
  // TODO 1: add a "Why this result?" <details> panel listing result.path in plain words.
  // TODO 2: save { time, inputs: values, label, confidence } to history.
});

/* ---------- Views (hash navigation) ---------- */
function showView() {
  const view = (location.hash || '#predict').slice(1);
  for (const name of ['predict', 'history', 'about']) {
    $(`view-${name}`).hidden = name !== view;
    const link = document.querySelector(`nav a[href="#${name}"]`);
    if (name === view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  // TODO 3: when the view is "about", fill #model-card: what data, how accurate, limits, responsible-AI note.
}
window.addEventListener('hashchange', showView);
showView();
