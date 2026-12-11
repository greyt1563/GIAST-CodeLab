import type { CapstonePlannerActivity, CapstoneSection } from '../../src/activities/types';
import type { AdvancedLessonContent } from '../../src/courses/types';
import { bug, checklist, fill, match, mc, order, q, quiz, sort, tf } from '../helpers';
import { SAMPLE_DATA_NOTE } from './module-4a';
import { AI_SERVICE_NOTE, GIT_ADAPTATION, ML_ADAPTATION, SIM_SERVER_ADAPTATION, pyFile, webLab } from './shared';

/** Module 4 · Artificial Intelligence & Capstone, Months 22–24 (Weeks 85–96). */

const planner = (title: string, prompt: string, focus: CapstoneSection[]): CapstonePlannerActivity => ({
  type: 'capstone-planner',
  title,
  prompt,
  focus,
});

const CAPSTONE_NOTE =
  'Your capstone plan is saved in this browser only (it is the same plan every capstone week, so it grows as you go). Nothing is uploaded. Use “Export” to download it as a text file and keep a copy, and “Import” to move it to another computer. If you clear your browser data, the plan is deleted.';

export const lessons: AdvancedLessonContent[] = [
  {
    week: 85,
    platform: 'data-ai',
    activityLabel: 'Python Lab: a decision tree built from scratch, with test accuracy and feature importance',
    hook: 'A decision tree predicts the way you play “20 questions”: each question splits the students into purer groups until the answer is clear.',
    explain: [
      'Classification predicts a category (pass / not pass, spam / ok). A decision tree learns a sequence of yes/no questions such as “study_hours ≤ 3.3?”.',
      'At every step the tree tries every feature and threshold and keeps the question that makes the two groups purest. Gini impurity measures the mix: 0 = all the same, 0.5 = a 50/50 mix.',
      'A tree is easy to explain: follow the questions from the top to a leaf. That makes it good for products where people deserve a reason.',
      'Feature importance adds up how much each feature reduced impurity. It tells you what the model relies on, not what causes the outcome.',
      'Depth controls complexity: a deep tree can memorise the training data (Week 88).',
    ],
    vocab: {
      Classification: 'Predicting a category.',
      'Decision tree': 'A model made of yes/no questions.',
      'Gini impurity': 'How mixed the labels in a group are.',
      Leaf: 'An end of the tree that gives the prediction.',
      'Feature importance': 'How much the model relies on each feature.',
    },
    handsOn: {
      intro: 'Follow the tree the program learns.',
      activity: mc('Follow the tree', 'The tree: “study_hours ≤ 3.3?” yes → “practice ≤ 7?” → no; no → “attendance ≤ 74?” → yes either way (at depth 2). What does it predict?', [
        q('5 hours, 90% attendance, 6 quizzes', ['yes (pass)', 'no'], 0),
        q('1.5 hours, 95% attendance, 9 quizzes', ['no', 'yes (pass)'], 0),
        q('3.0 hours, 75% attendance, 2 quizzes', ['no', 'yes (pass)'], 0),
      ]),
    },
    environment: pyFile(
      'adv-85-decision-tree',
      'The learned tree printed as questions (“Is study_hours <= 3.3?” …), “Test accuracy: 75% on 12 unseen students”, feature importance study_hours 77%, practice 13%, attendance 11%, and predictions for 3 new students (yes, no, no).',
    ),
    challenge: {
      criteria: ['A classifier trained on another dataset.', 'Test accuracy reported.', 'The top two features explained in plain language.', 'One prediction traced through the tree.'],
    },
    debug: {
      intro: 'True or false?',
      activity: tf('Reading a tree', 'Decide whether each statement is true.', [
        ['A decision tree can explain each prediction by its path.', true],
        ['High importance for study_hours proves studying causes passing.', false, 'Importance shows what the model uses, not causes.'],
        ['A gini impurity of 0 means the group has only one label.', true],
        ['A deeper tree is always more accurate on new data.', false, 'It may overfit.'],
      ]),
    },
    check: quiz([
      q('Which is a classification problem?', ['Will this email be spam? (yes/no)', 'How many cm will the plant grow?', 'What will the temperature be?', 'What is 3 × 4?'], 0),
      q('How does the tree choose a question?', ['The one that makes the groups purest', 'At random', 'Alphabetically', 'The first column'], 0),
      q('Why are trees good for products?', ['Their decisions can be explained', 'They are always right', 'They need no data', 'They are secret'], 0),
    ]),
    adaptation: ML_ADAPTATION,
  },
  {
    week: 86,
    platform: 'data-ai',
    activityLabel: 'Line-fit lab and Python Lab: regression with a least-squares line, residuals and mean absolute error',
    hook: 'Will a flat cost 180 or 280? Regression predicts a number, and tells you how far off it usually is.',
    explain: [
      'Regression predicts a number (price, temperature, mark). Linear regression fits a straight line: prediction = m × x + c.',
      'The slope m is the change in the prediction for one more unit of x; the intercept c is the prediction when x is 0.',
      'Least squares picks the line that makes the squared errors (residuals) as small as possible. A residual = actual − predicted.',
      'Mean absolute error (MAE) is the average size of the errors, in the same unit as the target: easy to explain to anyone.',
      'Do not extrapolate: the line is only trustworthy inside the range of data it learned from.',
    ],
    vocab: {
      Regression: 'Predicting a number.',
      Slope: 'How much the prediction changes per unit of x.',
      Residual: 'Actual value minus predicted value.',
      MAE: 'Mean absolute error: the average size of the mistakes.',
      Extrapolation: 'Predicting outside the range of the data.',
    },
    handsOn: {
      intro: 'Drag the line to fit the points as well as you can, then compare with the best line. (Sample data: invented students.)',
      activity: {
        type: 'line-fit',
        title: 'Fit the line',
        prompt: 'Each point is an invented student: study hours per week and test mark. Move the line until its error is close to the best possible line.',
        xLabel: 'Study hours per week',
        yLabel: 'Mark',
        xMax: 6,
        yMax: 100,
        points: [
          { x: 0.5, y: 34 },
          { x: 1.0, y: 45 },
          { x: 1.5, y: 41 },
          { x: 2.0, y: 52 },
          { x: 2.5, y: 55 },
          { x: 3.0, y: 61 },
          { x: 3.5, y: 58 },
          { x: 4.0, y: 70 },
          { x: 4.5, y: 72 },
          { x: 5.0, y: 79 },
          { x: 5.5, y: 77 },
        ],
        tolerance: 1.15,
      },
    },
    environment: pyFile(
      'adv-86-regression',
      '“Line of best fit: price = 2.27 x area + 51.9”, 8 test homes with residuals, “Mean absolute error (MAE): 5.6 thousand”, a text plot of the homes and the line, and a warning that a 400 m² prediction (962) is extrapolation.',
    ),
    challenge: {
      criteria: ['A numeric outcome predicted from your own data.', 'The slope explained in words.', 'MAE on test rows explained in plain words.', 'One extrapolation risk named.'],
    },
    debug: {
      intro: 'Fix the residual line.',
      activity: bug('Residuals all positive', 'MAE comes out bigger than any single error. Which line is wrong?', [
        'errors = []',
        'for h in test:',
        '    pred = m * h["area"] + c',
        '    errors.append(h["price"] - pred)',
        'mae = sum(errors) / len(errors)',
      ], 3, ['errors.append(abs(h["price"] - pred))', 'errors.append(pred)', 'errors.append(h["price"])', 'errors = 0'], 'MAE averages the SIZE of each error, so take the absolute value. Without abs(), positive and negative errors cancel out (the result is then smaller, not a fair measure).', true),
    },
    check: quiz([
      q('price = 2.27 × area + 51.9. What does 2.27 mean?', ['Each extra m² adds about 2.27 thousand', 'The price of the smallest flat', 'The error', 'The number of rooms'], 0),
      q('Actual 190, predicted 181.6. Residual?', ['+8.4', '−8.4', '371.6', '0'], 0),
      q('Regression or classification: predicting tomorrow’s temperature?', ['Regression', 'Classification', 'Clustering', 'Neither'], 0),
    ]),
    adaptation: ML_ADAPTATION,
  },
  {
    week: 87,
    platform: 'data-ai',
    activityLabel: 'Threshold lab and Python Lab: confusion matrix, precision and recall for a learned spam filter',
    hook: 'A filter that is “92% accurate” can still hide your friend’s message, or let every scam through. Which mistakes matter?',
    explain: [
      'A confusion matrix counts four outcomes: true positives (spam caught), false positives (real message flagged), true negatives and false negatives (spam missed).',
      'Accuracy = all correct ÷ all predictions. It misleads when one class is rare.',
      'Precision = of everything flagged, how much really was positive. Recall = of all real positives, how many were caught.',
      'Moving the decision threshold trades one for the other: stricter → higher precision, lower recall.',
      'Choose the metric from the cost of mistakes: a spam filter values precision (do not hide real mail); a health screening values recall (do not miss a case).',
    ],
    vocab: {
      'Confusion matrix': 'A table of correct and wrong predictions by class.',
      'False positive': 'Predicted positive, actually negative.',
      'False negative': 'Predicted negative, actually positive.',
      Precision: 'Correct positives ÷ all predicted positives.',
      Recall: 'Correct positives ÷ all actual positives.',
    },
    handsOn: {
      intro: 'Move the threshold. Find one where precision AND recall are both at least 80%. (Sample data: invented messages with a pretend model score.)',
      activity: {
        type: 'threshold-lab',
        title: 'Choose a threshold',
        prompt: 'Messages scoring above the threshold are flagged as spam.',
        positive: 'spam',
        negative: 'ok',
        items: [
          { name: 'Claim your FREE prize now', score: 0.95, actual: true },
          { name: 'Verify your password urgently', score: 0.88, actual: true },
          { name: 'Cheap watches, buy now', score: 0.81, actual: true },
          { name: 'Your free bus pass is ready', score: 0.7, actual: false },
          { name: 'Act now: gift card expires', score: 0.62, actual: true },
          { name: 'Earn cash from home', score: 0.45, actual: true },
          { name: 'Can I borrow your calculator?', score: 0.35, actual: false },
          { name: 'Practice is cancelled', score: 0.22, actual: false },
          { name: 'See you at the library', score: 0.15, actual: false },
          { name: 'Happy birthday!', score: 0.05, actual: false },
        ],
        goal: { precision: 0.8, recall: 0.8 },
      },
    },
    environment: pyFile(
      'adv-87-metrics',
      'One mistake on the 12 test messages (a false positive with an explanation), a confusion matrix (5, 0 / 1, 6), accuracy 92%, precision 83%, recall 100%, which metric matters for which product, and why 95% accuracy can mean 0% recall.',
    ),
    challenge: {
      criteria: ['A dataset where 95% of examples are one class.', 'A “model” that always predicts the common class.', 'Its accuracy, precision and recall.', 'An explanation of why accuracy misleads.'],
    },
    debug: {
      intro: 'Fill the formulas.',
      activity: fill(
        'Precision and recall',
        'Choose the missing lines.',
        ['tp, fp, fn = 5, 1, 0', null, null],
        ['precision = tp / (tp + fp)', 'recall = tp / (tp + fn)'],
        ['precision = tp / (tp + fn)', 'recall = (tp + fp) / tp', 'precision = fp / tp'],
        true,
      ),
    },
    check: quiz([
      q('A real message goes to the spam folder. Which outcome is it?', ['False positive', 'False negative', 'True positive', 'True negative'], 0),
      q('Screening for an illness: which metric matters most?', ['Recall (do not miss a case)', 'Precision', 'Accuracy only', 'Speed'], 0),
      q('Raising the threshold usually…', ['raises precision and lowers recall', 'raises both', 'lowers both', 'changes nothing'], 0),
    ]),
    adaptation: ML_ADAPTATION,
  },
  {
    week: 88,
    platform: 'data-ai',
    activityLabel: 'Python Lab: overfitting (tree depth vs train and test accuracy) and an honest feature-engineering experiment log',
    hook: 'A model that scores 100% on its own training data might be useless tomorrow. The gap between train and test tells the truth.',
    explain: [
      'Underfitting: too simple to capture the pattern (low train AND test scores). Overfitting: memorises noise (high train, lower test).',
      'Watch the gap: as tree depth grows, training accuracy reaches 100% while test accuracy stops improving.',
      'One split can be lucky. Repeating the experiment with several random splits and averaging (the idea behind cross-validation) gives a fairer comparison.',
      'Feature engineering creates better inputs from existing columns (a ratio, a difference, a band) without peeking at the label or the test set.',
      'Keep an experiment log: what changed, train score, test score, decision. Report it honestly, even when nothing improved.',
    ],
    vocab: {
      Overfitting: 'Learning the training data too closely, including its noise.',
      Underfitting: 'A model too simple to learn the pattern.',
      'Cross-validation': 'Testing on several different splits and averaging.',
      'Feature engineering': 'Making new, more useful input columns.',
      'Experiment log': 'A record of each change and its result.',
    },
    handsOn: {
      intro: 'Underfitting, good fit or overfitting?',
      activity: sort('Diagnose the model', 'Sort each result.', ['Underfitting', 'Good fit', 'Overfitting'], [
        ['Train 62%, test 60%', 0],
        ['Train 84%, test 83%', 1],
        ['Train 100%, test 70%', 2],
        ['Train 55%, test 57%', 0],
        ['Train 99%, test 78%', 2],
        ['Train 90%, test 88%', 1],
      ]),
    },
    environment: pyFile(
      'adv-88-overfitting',
      'Averages over 10 splits: depth 1 train 84% / test 81% … depth 30 train 100% / test 83% with a growing gap, then an experiment log: baseline 92% / 83% vs + screen_hours + focus 93% / 85%, and a leakage warning.',
    ),
    challenge: {
      criteria: ['One earlier model improved.', 'At least 3 experiments in a table (change, train, test, decision).', 'Train and test both reported.', 'An honest conclusion, even if nothing improved.'],
      activity: {
        type: 'planner',
        title: 'Experiment log',
        prompt: 'Record every experiment, including the ones that did not help.',
        fields: [
          { label: 'Baseline', hint: 'Model, features, train %, test %' },
          { label: 'Experiment 1', hint: 'Change · train % · test % · keep?' },
          { label: 'Experiment 2', hint: 'Change · train % · test % · keep?' },
          { label: 'Experiment 3', hint: 'Change · train % · test % · keep?' },
          { label: 'Conclusion', hint: 'What really helped, and how sure are you?', long: true },
        ],
      },
    },
    debug: {
      intro: 'Which “improvement” is not honest?',
      activity: mc('Honest improvements', 'Pick the problem.', [
        q('“I tried 40 settings and kept the one with the best TEST score.”', ['The test set was used to choose, so the score is now optimistic', 'Nothing is wrong', '40 is too few', 'Settings do not matter'], 0),
        q('“Adding the mark column raised accuracy to 100%.”', ['Leakage: the mark decides the label', 'A great feature', 'Overfitting only', 'Underfitting'], 0),
      ]),
    },
    check: quiz([
      q('Train 100%, test 70%. Diagnosis?', ['Overfitting', 'Underfitting', 'Perfect model', 'Leakage only'], 0),
      q('Why average over several splits?', ['One split can be lucky or unlucky', 'It is faster', 'It removes noise from data', 'Python needs it'], 0),
      q('Which is feature engineering?', ['focus = study_hours − 0.3 × screen_hours', 'Deleting the test set', 'Renaming the file', 'Using a bigger screen'], 0),
    ]),
    adaptation: ML_ADAPTATION,
  },
  {
    week: 89,
    platform: 'data-ai',
    activityLabel: 'Python Lab: save a trained model as JSON with a model card, and load it in a separate predictor module with input validation',
    hook: 'A model inside a notebook helps nobody. Saving it and wrapping it in a safe predictor turns it into something people can use.',
    explain: [
      'Train once, save the model, then load it whenever you need a prediction. In scikit-learn you would use joblib; our tree is plain data, so it is saved as JSON.',
      'JSON is safer to load than formats that can contain code: loading JSON can never run anything.',
      'Save notes with the model: version, training data, features, allowed ranges and test accuracy. This is a simple “model card”.',
      'A predictor module separates the app from the model: load_model(), validate(inputs) and predict(inputs).',
      'Validate every input: missing fields, text instead of numbers, values outside the training range. Apply exactly the same preprocessing as in training.',
    ],
    vocab: {
      Serialisation: 'Saving an object to a file so it can be loaded later.',
      'Model card': 'Notes describing a model, its data, accuracy and limits.',
      Validation: 'Checking inputs before using them.',
      Versioning: 'Labelling each saved model so you know which one made a prediction.',
    },
    handsOn: {
      intro: 'Valid input or not?',
      activity: sort('Validate the input', 'Sort each input (study hours 0–40, attendance 0–100, practice 0–10).', ['Valid', 'Reject with a message'], [
        ['study 5, attendance 92, practice 7', 0],
        ['study “lots”', 1],
        ['attendance 120', 1],
        ['practice missing', 1],
        ['study 0, attendance 100, practice 0', 0],
        ['study −2', 1],
      ]),
    },
    environment: pyFile(
      'adv-89-predictor',
      '“Saved model.json (version 1.0, test accuracy 67%)”, “Reloaded model gives identical predictions: True”, 2 predictions with confidence and how many similar training students they are based on, then 2 clear rejections (“study_hours must be a number”, “attendance must be between 0 and 100; missing practice”).',
    ),
    challenge: {
      criteria: ['A CLI predictor for another model.', 'Required inputs and ranges documented.', 'At least 3 invalid inputs tested.', 'Limitations written down.'],
    },
    debug: {
      intro: 'Why would this predictor give wrong answers?',
      activity: mc('Preprocessing mismatch', 'Choose the cause.', [
        q('Training scaled study hours to 0–1, the app sends raw hours (0–40).', ['The app must apply the same scaling as training', 'Nothing is wrong', 'Use a bigger model', 'Sort the inputs'], 0),
        q('The app sends attendance as the text "92".', ['Convert to a number before comparing', 'Text is fine', 'Remove attendance', 'Add quotes'], 0),
      ]),
    },
    check: quiz([
      q('Why save the version with the model?', ['To know which model made each prediction', 'To make it smaller', 'Python requires it', 'For decoration'], 0),
      q('Why is JSON a safe format for this model?', ['Loading JSON can never run code', 'It is encrypted', 'It is the fastest', 'It hides the model'], 0),
      q('An input of 120% attendance should…', ['be rejected with a clear message', 'be predicted anyway', 'crash the program', 'be changed to 100 silently'], 0),
    ]),
    adaptation: ML_ADAPTATION,
  },
  {
    week: 90,
    platform: 'data-ai',
    activityLabel: 'Web Lab: an AI-powered web page (form → POST /predict → result card) with a “why this result?” panel; a prompt-design activity',
    hook: 'A model becomes a product when someone can use it: a form, a clear answer, a reason, and an honest warning.',
    explain: [
      'A model API: the front-end sends the inputs as JSON to POST /predict; the server validates them, runs the model and answers with JSON.',
      'Design for every state: loading (disable the button), success (result card), invalid input (the server’s 400 message), and the server being down.',
      'Show uncertainty honestly: “19 similar students all passed” is clearer than “100%”. Add a note on the model’s limits.',
      'Hosted AI services (chatbots, image tools) are used through an API key. Keys stay on the server, never in front-end code; services have usage limits and costs, and their output can be wrong.',
      'Human oversight: AI output is advice, not a decision. Say so in the interface.',
    ],
    vocab: {
      'Model API': 'A web endpoint that returns predictions.',
      'Result card': 'The part of the page that shows the prediction.',
      'API key': 'A secret that identifies who is using a service.',
      Prompt: 'The instruction text sent to a generative AI model.',
      Disclaimer: 'A clear note about limits and risks.',
    },
    handsOn: {
      intro: 'Design a prompt for an AI study helper (no AI is called: you are designing it on paper).',
      activity: {
        type: 'planner',
        title: 'AI study helper prompt',
        prompt: 'Write the instructions you would give a study-helper chatbot, then list its risks. This stays on this page; nothing is sent to an AI service.',
        fields: [
          { label: 'Role and goal', hint: 'You are a patient study helper for 13–14-year-olds who…', long: true },
          { label: 'Rules', hint: 'Explain step by step; do not just give answers; say when unsure', long: true },
          { label: 'What it must never do', hint: 'Ask for personal details, write whole assignments…', long: true },
          { label: 'Risks', hint: 'Wrong answers, over-reliance, privacy…', long: true },
          { label: 'Human oversight', hint: 'Who checks its use, and how?' },
        ],
      },
    },
    environment: webLab(
      'adv-90-predict-app',
      'Entering 5, 92, 7 shows “Likely to pass” with “100% of the 19 most similar training students had this result” and a “Why this result?” panel listing the questions; “lots” shows “study hours must be a number”; with the server off, a friendly “not available” message appears.',
      { mockApi: true },
    ),
    challenge: {
      criteria: ['Loading, success, invalid-input and server-down states all handled.', 'A “why this result?” panel with the top features.', 'A note on the model’s limits.', 'No API keys or secrets anywhere in the front-end.'],
    },
    debug: {
      intro: 'Find the security problem.',
      activity: bug('Secret in the browser', 'Which line must never be in front-end code?', [
        "const API = 'https://api.example.com';",
        "const AI_KEY = 'MY-SECRET-KEY-12345';",
        "fetch(`${API}/predict`, { method: 'POST', body: JSON.stringify(input) });",
      ], 1, ['Remove it: keys live on the server only', 'Rename it to key2', 'Put it in a comment', 'Move it to style.css'], 'Anyone can read front-end code (View source). A key there can be copied and used up at your cost. Call your own server, which keeps the key secret.', true),
    },
    check: quiz([
      q('The server answers 400. What should the page show?', ['The server’s message about the input', '“Success!”', 'Nothing', 'A blank page'], 0),
      q('Where must an AI service’s API key be kept?', ['On the server only', 'In script.js', 'In the URL', 'In localStorage'], 0),
      q('Why show a limits note next to the result?', ['So users do not treat a prediction as certain', 'For decoration', 'Browsers require it', 'To slow users down'], 0),
    ]),
    extension: 'Show the 3 most recent predictions, saved in this browser only.',
    adaptation: `${SIM_SERVER_ADAPTATION} ${AI_SERVICE_NOTE}`,
  },
  {
    week: 91,
    platform: 'capstone',
    activityLabel: 'Capstone planner: problem statement and user research (Stages 1–2)',
    hook: 'The capstone is your own AI product, from idea to Demo Day. It starts with a real problem and the people who have it.',
    explain: [
      'Find problems around you: school, clubs, hobbies, the environment, the community. Good capstone problems are specific and small enough to finish.',
      'Write a problem statement: who has the problem, what it is, and why it matters. Then check that data could help solve it.',
      'Research users: 3–5 short interviews or a short anonymous survey. Ask about their experience, not about your solution.',
      'Turn research into a persona and a user journey. Choose one idea and justify it with evidence.',
      'Think about responsibility from day one: what data would you need, and could anyone be harmed?',
    ],
    vocab: {
      'Problem statement': 'Who has what problem and why it matters.',
      'User research': 'Learning what users really need.',
      'User journey': 'The steps a user takes, including frustrations.',
      Feasible: 'Possible with the time, data and skills you have.',
    },
    handsOn: {
      intro: 'Good interview question or not?',
      activity: sort('Interview questions', 'Sort each question.', ['Good (open, about their experience)', 'Poor (leading or about your idea)'], [
        ['Tell me about the last time you lost track of homework.', 0],
        ['What do you do when you do not understand a topic?', 0],
        ['What was hardest about revising for your last test?', 0],
        ['Wouldn’t an AI app be amazing?', 1],
        ['Would you use my app?', 1],
        ['Do you agree that planners are boring?', 1],
      ]),
    },
    challenge: {
      criteria: ['3 problem ideas compared.', 'One problem statement chosen with a reason.', 'Research with 3–5 users (anonymous notes).', 'A persona and the main pain points.'],
      activity: planner('Capstone plan: Stages 1–2', 'Fill in the problem and the users. The other sections are for later weeks.', ['problem', 'users']),
    },
    debug: {
      intro: 'Is this capstone problem feasible?',
      activity: mc('Scope it', 'Choose the most feasible version.', [
        q('Idea: “AI that ends climate change”', ['Predict which school bins are full, from fill-level logs, to plan collections', 'Keep the idea as it is', 'Build a satellite', 'Predict all weather on Earth'], 0),
        q('Idea: “an app for everyone’s health”', ['Suggest a sleep-friendly bedtime from an anonymous sleep log', 'Diagnose illnesses', 'Replace doctors', 'Collect everyone’s medical records'], 0),
      ]),
    },
    check: quiz([
      q('What makes a good capstone problem?', ['Specific, real, and possible to finish with available data', 'As big as possible', 'Secret', 'Copied from an app'], 0),
      q('Why interview users before building?', ['To learn their real needs', 'To sell the app', 'To collect personal data', 'It is not needed'], 0),
    ]),
    adaptation: CAPSTONE_NOTE,
  },
  {
    week: 92,
    platform: 'capstone',
    activityLabel: 'Capstone planner: requirements, MoSCoW priorities, data plan and product design (Stages 3–4)',
    hook: 'A clear plan saves weeks. Today you decide exactly what “done” means, and what you will NOT build.',
    explain: [
      'Functional requirements say what the product does (“predict the result from 3 inputs”); non-functional ones say how well (“loads in 2 seconds”, “works by keyboard”).',
      'User stories: “As a [user], I want [goal] so that [benefit]”, each with acceptance criteria you can test.',
      'MoSCoW priorities: Must have, Should have, Could have, Won’t have (this time).',
      'The data plan: which dataset, which features, which label, how it will be cleaned, and any privacy rules.',
      'Design: wireframes for each screen, the architecture (data → model → predictor → interface) and the responsible-AI choices.',
    ],
    vocab: {
      Requirement: 'Something the product must do or be.',
      'User story': 'A requirement written from the user’s point of view.',
      'Acceptance criteria': 'Tests that show a story is done.',
      MoSCoW: 'Must / Should / Could / Won’t priorities.',
    },
    handsOn: {
      intro: 'Sort the features of a study-planner AI with MoSCoW.',
      activity: sort('MoSCoW', 'Sort each feature for a 4-week build.', ['Must', 'Should', 'Could', 'Won’t (this time)'], [
        ['Enter study habits and see a prediction', 0],
        ['Clear error messages for invalid input', 0],
        ['“Why this result?” panel', 1],
        ['History of past predictions', 1],
        ['Dark mode', 2],
        ['Login with accounts', 3],
        ['Chatbot that writes essays', 3],
      ]),
    },
    challenge: {
      criteria: ['At least 5 user stories with acceptance criteria.', 'MoSCoW priorities.', 'A data plan (source, features, label, cleaning, privacy).', 'Wireframes and an architecture sketch.'],
      activity: planner('Capstone plan: Stages 3–4', 'Write the requirements and the design.', ['requirements', 'design']),
    },
    debug: {
      intro: 'Make the acceptance criterion testable.',
      activity: mc('Testable criteria', 'Pick the testable version.', [
        q('“The app should be fast.”', ['The result appears within 2 seconds of pressing Predict', 'The app is quick', 'Users like the speed', 'Fast enough'], 0),
        q('“The app should handle mistakes.”', ['Entering “lots” shows “study hours must be a number”', 'The app is robust', 'Errors are OK', 'No crashes, hopefully'], 0),
      ]),
    },
    check: quiz([
      q('“Works with keyboard only” is a…', ['non-functional requirement', 'functional requirement', 'user persona', 'dataset'], 0),
      q('What does “Won’t have (this time)” protect?', ['Your time: you finish the important things first', 'Nothing', 'The data', 'Your password'], 0),
    ]),
    adaptation: CAPSTONE_NOTE,
  },
  {
    week: 93,
    platform: 'capstone',
    activityLabel: 'Capstone: data-preparation template in Python Lab (quality report, cleaning, baseline) and build milestones (Stages 5–6)',
    hook: 'Before any model, two things: clean data you trust, and a baseline score your model must beat.',
    explain: [
      'Start with a data quality report: rows, missing values per column, duplicates, label balance and group balance.',
      'Clean with written decisions and save the clean file separately: never overwrite your raw data.',
      'A baseline is the score of the simplest possible guess (always the most common label). If your model cannot beat it, it is not learning.',
      'Build the core in small milestones: data → model → predictor → interface. Commit after each working step with a clear message.',
      'Keep secrets and personal data out of your project files and out of version control.',
    ],
    vocab: {
      Baseline: 'The score of the simplest guess; the score to beat.',
      Milestone: 'A small, checkable step in the build.',
      Commit: 'A saved snapshot of the project with a message.',
    },
    handsOn: {
      intro: 'Put the build milestones in order.',
      activity: order('Build milestones', 'Drag into order.', ['Data quality report', 'Clean data saved separately', 'Baseline recorded', 'First model trained and tested', 'Predictor module with validation', 'Interface connected to the predictor']),
    },
    environment: pyFile(
      'adv-93-capstone-data',
      'A quality report (61 rows, 1 missing study_hours, 1 duplicate, label balance yes 34 / no 27, North 47 / South 14), “removed 1 duplicate(s) and 1 row(s) with missing values -> 59 rows”, a baseline of 42% to beat, a feature summary and “Saved capstone_clean.csv”.',
    ),
    challenge: {
      criteria: ['A quality report for your capstone data.', 'Cleaning decisions written down.', 'A baseline score.', 'Milestones with dates, and a first commit.'],
      activity: planner('Capstone plan: Stages 5–6', 'Record your milestones and progress.', ['milestones']),
    },
    debug: {
      intro: 'Good commit message or not?',
      activity: sort('Commit messages', 'Sort each message.', ['Clear', 'Unclear'], [
        ['Clean survey data and record 42% baseline', 0],
        ['Add input validation to predictor', 0],
        ['Fix crash when attendance is empty', 0],
        ['stuff', 1],
        ['asdf', 1],
        ['final final v2', 1],
      ]),
    },
    check: quiz([
      q('Your model scores 58%; the baseline is 60%. Conclusion?', ['The model is not yet learning anything useful', 'Great result', 'The baseline is wrong', 'Ship it'], 0),
      q('Why keep the raw data file unchanged?', ['So cleaning can be checked and repeated', 'To save space', 'Python requires it', 'No reason'], 0),
    ]),
    adaptation: `${SAMPLE_DATA_NOTE} ${GIT_ADAPTATION}`,
  },
  {
    week: 94,
    platform: 'capstone',
    activityLabel: 'Web Lab: capstone app template (form built from your model, “why” panel, saved history, model card) (Stages 7–8)',
    hook: 'This week your model meets its users. The interface decides whether people understand, trust and use it.',
    explain: [
      'Plug your saved model (JSON) into the app template. The form is built from the model’s features and ranges, so it fits any small tree model.',
      'Show every result with its reason (the questions the tree asked) and its uncertainty.',
      'Save history in the browser with a versioned key, and survive damaged saved data instead of crashing.',
      'A model card page tells users what the model is for, what data it learned from, how accurate it is and its limits.',
      'Check accessibility: labels on every input, keyboard use, visible focus, colour contrast and a phone-width layout.',
    ],
    vocab: {
      Integration: 'Connecting the model to the rest of the product.',
      Uncertainty: 'How sure the model is, shown honestly.',
      Accessibility: 'Making the product usable by everyone.',
    },
    handsOn: {
      intro: 'Match each user need to the interface feature.',
      activity: match('Design for trust', 'Match.', [
        ['“Why did it say that?”', 'A “why this result?” panel'],
        ['“How sure is it?”', 'Confidence in plain words'],
        ['“What is this based on?”', 'A model card page'],
        ['“I typed it wrong”', 'A clear, specific error message'],
        ['“Can I see my earlier results?”', 'History saved in this browser'],
      ]),
    },
    environment: webLab(
      'adv-94-capstone-app',
      'The solution adds a “Why this result?” panel, history saved in this browser (a damaged saved value is reset with a console warning instead of crashing), a Clear history button and an “About the model” card. Entering 5, 92, 7 shows “Likely to pass”.',
    ),
    challenge: {
      criteria: ['Your own model plugged into the template.', 'Why panel, history and model card working.', 'Invalid inputs handled with clear messages.', 'Tested with keyboard only and at phone width.'],
      activity: planner('Capstone plan: Stages 7–8', 'Update your milestones and design notes with what you built.', ['milestones', 'design']),
    },
    debug: {
      intro: 'Why does the app crash for one user?',
      activity: bug('Damaged saved data', 'A user’s saved history is not valid JSON. Which line crashes?', [
        'function loadHistory() {',
        "  return JSON.parse(localStorage.getItem('capstone-app/history:v1') || '[]');",
        '}',
      ], 1, ['Wrap JSON.parse in try/catch and reset to [] if it fails', 'Use a shorter key', 'Remove || \'[]\'', 'Call it twice'], 'JSON.parse throws on damaged text. Catch the error, warn, reset the key and continue with an empty list.', true),
    },
    check: quiz([
      q('Why put “:v1” in the storage key?', ['So a new data shape can use a new key safely', 'It looks nice', 'localStorage requires it', 'It encrypts the data'], 0),
      q('Which shows uncertainty honestly?', ['“19 similar students all passed; it can still be wrong”', '“You WILL pass”', '“100% guaranteed”', 'Nothing'], 0),
    ]),
    adaptation: CAPSTONE_NOTE,
  },
  {
    week: 95,
    platform: 'capstone',
    activityLabel: 'Capstone: evaluation harness in Python Lab (v1 vs v2 on held-out data, fairness by group, user-test log) (Stages 9–10)',
    hook: 'Testing a capstone means testing the code, the model AND the experience, and reporting what you find, even when it is not what you hoped.',
    explain: [
      'Functional tests: every main scenario works, including invalid and edge inputs.',
      'Model tests: compare versions on held-out data that was never used for choices. Check results for each group, not just overall.',
      'User tests: watch 3 people use the product without help. Record each issue, its severity and what you did.',
      'Fix the biggest issues first, retest, and record before-and-after evidence.',
      'If an “improvement” is worse on held-out data or for one group, keep the earlier version and say why. That is good science.',
    ],
    vocab: {
      'Held-out data': 'Data kept apart for the final, honest test.',
      Severity: 'How serious an issue is.',
      Regression: 'In testing: something that used to work and now does not.',
    },
    handsOn: {
      intro: 'Which kind of test finds each problem?',
      activity: match('Kinds of testing', 'Match.', [
        ['“lots” in the hours box crashes the app', 'Functional test (invalid input)'],
        ['v2 is worse for South students', 'Model test by group'],
        ['Testers do not understand “confidence”', 'User test'],
        ['The old history no longer loads after an update', 'Regression test'],
      ]),
    },
    environment: pyFile(
      'adv-95-capstone-evaluation',
      'v1 (held-out 80%) vs v2 (train 96%, held-out 77%): “that is overfitting”, an honest decision to keep v1, “Fairness warning: v2 is worse than v1 for South (78% -> 56%)”, a user-test log of 4 issues (4 fixed) and the final checklist.',
    ),
    challenge: {
      criteria: ['Functional, model and user tests carried out.', 'Results for each group, not just overall.', 'Issues fixed with before-and-after evidence.', 'An honest decision about which version to keep.'],
      activity: planner('Capstone plan: Stages 9–10', 'Record your tests and improvements.', ['testing', 'improvements']),
    },
    debug: {
      intro: 'True or false?',
      activity: tf('Honest evaluation', 'Decide whether each statement is true.', [
        ['If overall accuracy rises, every group must be better off.', false, 'Check each group separately.'],
        ['Keeping an earlier version can be the right decision.', true],
        ['You may tune your model on the held-out test set.', false, 'Then it is no longer an honest final test.'],
        ['A small group’s score is less certain than a big group’s.', true],
      ]),
    },
    check: quiz([
      q('v2: train 96%, held-out 77%. v1: held-out 80%. Which to keep?', ['v1, and report why', 'v2, because 96% is higher', 'Both', 'Neither, delete the project'], 0),
      q('Which issue should be fixed first?', ['A major issue that blocks the main task', 'A colour preference', 'A typo in a comment', 'The font size of the footer'], 0),
    ]),
    adaptation: SAMPLE_DATA_NOTE,
  },
  {
    week: 96,
    platform: 'capstone',
    activityLabel: 'Capstone planner: README, responsible-AI statement, demo script and final reflection; Demo Day (Stages 11–12)',
    hook: 'Demo Day: five minutes to show what you built, how the model works, what it cannot do, and what you learned.',
    explain: [
      'Finish the README: what it does, how to run it, how to use it, the data, the model and its accuracy, limits, and credits.',
      'Write a responsible-AI statement: privacy, fairness checks, explanations, human oversight and known risks.',
      'Plan the 5-minute demo: problem (30 s) → users (30 s) → live demo (2 min) → how the model works (1 min) → limits and next steps (1 min). Rehearse and time it.',
      'Prepare a backup (screenshots or a short screen recording) in case the live demo fails, and run the demo from a clean start.',
      'Check that every claim on your slides matches your evidence. Then reflect: what you learned, what was hard, what you would do next.',
    ],
    vocab: {
      README: 'The front page of a project: what, why, how to run it.',
      'Responsible-AI statement': 'How the product handles privacy, fairness and oversight.',
      'Demo script': 'A timed plan of what you say and show.',
      Reflection: 'Looking back at what you learned and would change.',
    },
    handsOn: {
      intro: 'Put the Demo Day talk in order.',
      activity: order('5-minute demo', 'Drag into order.', ['The problem and who has it', 'What users told you', 'Live demo of the main task', 'How the model works and how accurate it is', 'Limits, responsible-AI choices and next steps', 'Questions']),
    },
    challenge: {
      criteria: ['README with setup, usage, data, model, limits and credits.', 'Responsible-AI statement.', 'Rehearsed 5-minute demo with a backup.', 'Final reflection; the planner exported and saved.'],
      activity: planner('Capstone plan: Stages 11–12', 'Write your presentation outline and final reflection, then Export the whole plan and keep it.', ['presentation', 'reflection']),
    },
    debug: {
      intro: 'Does each claim match the evidence?',
      activity: mc('Check your claims', 'Your evidence: held-out accuracy 80% on 30 invented students; 3 user testers. Pick the honest claim.', [
        q('Accuracy', ['80% on 30 held-out (invented) examples', 'Always right', '100% accurate', 'Better than a teacher'], 0),
        q('Users', ['3 testers found it easy after we fixed 4 issues', 'Everyone loves it', 'Millions of users', 'Tested by experts worldwide'], 0),
      ]),
    },
    check: checklist('Demo Day checklist', 'Tick each item when it is really done.', [
      'README finished (setup, usage, data, model, limits, credits).',
      'Responsible-AI statement written.',
      'Demo runs from a clean start.',
      'Backup screenshots or recording ready.',
      'Talk rehearsed and timed under 5 minutes.',
      'Every claim checked against the evidence.',
      'Answers prepared for likely questions.',
      'Capstone plan exported and saved.',
    ]),
    adaptation: CAPSTONE_NOTE,
  },
];
