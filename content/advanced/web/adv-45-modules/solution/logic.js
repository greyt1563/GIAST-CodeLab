// logic.js: pure functions. No DOM, so they are easy to test.
export function isCorrect(question, choice) {
  return choice === question.answer;
}

export function percent(score, total) {
  return total ? Math.round((score / total) * 100) : 0;
}
