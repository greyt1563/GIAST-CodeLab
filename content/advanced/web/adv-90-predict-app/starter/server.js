// SIMULATED SERVER: plays the part of a Python /predict route (Flask on a computer).
// codelab.mockServer answers fetch() calls to https://api.example.com/... inside the sandbox.
//
//   @app.post("/predict")            <- the Flask version
//   def predict_route():
//       data = request.get_json()
//       ...
const LABELS = { study_hours: 'study hours', attendance: 'attendance', practice: 'practice quizzes' };

function validate(input) {
  const problems = [];
  const values = {};
  for (const name of MODEL.features) {
    const raw = input ? input[name] : undefined;
    if (raw === undefined || String(raw).trim() === '') {
      problems.push(`${LABELS[name]} is missing`);
      continue;
    }
    const value = Number(raw);
    const [low, high] = MODEL.ranges[name];
    if (!Number.isFinite(value)) problems.push(`${LABELS[name]} must be a number`);
    else if (value < low || value > high) problems.push(`${LABELS[name]} must be between ${low} and ${high}`);
    else values[name] = value;
  }
  return { problems, values };
}

codelab.mockServer.route('POST', '/predict', (req) => {
  const { problems, values } = validate(req.body);
  if (problems.length) return { status: 400, body: { error: problems.join('; ') } };
  // Walk the tree, remembering each question and answer (the "path").
  let node = MODEL.tree;
  const path = [];
  while (!('leaf' in node)) {
    const goLeft = values[node.feature] <= node.threshold;
    path.push({ feature: node.feature, threshold: node.threshold, value: values[node.feature], answer: goLeft ? 'yes' : 'no' });
    node = goLeft ? node.left : node.right;
  }
  const pYes = node.yes / node.n;
  return {
    status: 200,
    body: {
      passed: node.leaf,
      confidence: Math.round((node.leaf === 'yes' ? pYes : 1 - pYes) * 100) / 100,
      based_on: node.n,
      path,
      model_version: MODEL.version,
    },
  };
});

// GET /model: the model card (what it is, what it was trained on, how good it is)
codelab.mockServer.route('GET', '/model', () => ({
  status: 200,
  body: { version: MODEL.version, trained_on: MODEL.trained_on, test_accuracy: MODEL.test_accuracy, importance: MODEL.importance },
}));
