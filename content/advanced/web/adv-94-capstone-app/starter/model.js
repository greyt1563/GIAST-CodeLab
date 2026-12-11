// model.js: the decision tree saved as JSON in Week 89 (model.json), trained on SAMPLE data.
// JSON is data, not code, so loading a model this way can never run anything unexpected.
// TODO: replace this example with YOUR capstone model (the JSON your Python program saved), and
// update TITLE, QUESTION and LABELS below. Keep the 'features', 'ranges' and 'tree' structure.
const TITLE = 'Pass Predictor';
const QUESTION = 'Is this student likely to pass the end-of-term test?';
const LABELS = { study_hours: 'Study hours per week', attendance: 'Attendance (%)', practice: 'Practice quizzes (0–10)' };
const OUTCOMES = { yes: 'Likely to pass', no: 'Likely not to pass' };

const MODEL = {
  version: '1.0',
  trained_on: '60 invented sample students (seed 19), 48 for training',
  features: ['study_hours', 'attendance', 'practice'],
  ranges: { study_hours: [0, 40], attendance: [0, 100], practice: [0, 10] },
  test_accuracy: 0.67,
  // Share of the "impurity" each feature removed while the tree was trained (feature importance).
  importance: { study_hours: 0.64, practice: 0.27, attendance: 0.09 },
  tree: {
    feature: 'study_hours', threshold: 3.3,
    left: {
      feature: 'practice', threshold: 7,
      left: { leaf: 'no', n: 16, yes: 0 },
      right: { feature: 'practice', threshold: 9, left: { leaf: 'yes', n: 4, yes: 3 }, right: { leaf: 'no', n: 2, yes: 0 } },
    },
    right: {
      feature: 'attendance', threshold: 74,
      left: { feature: 'practice', threshold: 6, left: { leaf: 'no', n: 4, yes: 1 }, right: { leaf: 'yes', n: 3, yes: 3 } },
      right: { leaf: 'yes', n: 19, yes: 19 },
    },
  },
};
