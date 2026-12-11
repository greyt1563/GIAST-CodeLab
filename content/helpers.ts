/**
 * Small helpers that keep the lesson content files readable.
 * They only build plain data objects (see src/activities/types.ts).
 */
import type {
  Activity,
  CategorizeActivity,
  FindErrorActivity,
  FillMissingActivity,
  GridWorld,
  MCQuestion,
  MatchingActivity,
  MultipleChoiceActivity,
  OrderingActivity,
  PatternActivity,
  TrueFalseActivity,
  ChecklistActivity,
} from '../src/activities/types';

export const q = (question: string, options: string[], answer: number, explain?: string, code?: string[]): MCQuestion => ({
  q: question,
  options,
  answer,
  explain,
  code,
});

export const quiz = (questions: MCQuestion[], title = 'Knowledge check', prompt = 'Choose the best answer for each question, then press Check.'): MultipleChoiceActivity => ({
  type: 'multiple-choice',
  title,
  prompt,
  questions,
});

export const mc = (title: string, prompt: string, questions: MCQuestion[]): MultipleChoiceActivity => ({
  type: 'multiple-choice',
  title,
  prompt,
  questions,
});

export const tf = (title: string, prompt: string, statements: [string, boolean, string?][], reference?: string[]): TrueFalseActivity => ({
  type: 'true-false',
  title,
  prompt,
  statements: statements.map(([text, answer, explain]) => ({ text, answer, explain })),
  reference,
});

export const order = (title: string, prompt: string, items: string[]): OrderingActivity => ({ type: 'ordering', title, prompt, items });

export const pattern = (
  title: string,
  prompt: string,
  rounds: { sequence: (string | null)[]; options: string[]; answer: string; rule?: string }[],
): PatternActivity => ({ type: 'pattern', title, prompt, rounds });

export const match = (title: string, prompt: string, pairs: [string, string][], leftLabel?: string, rightLabel?: string): MatchingActivity => ({
  type: 'matching',
  title,
  prompt,
  pairs,
  leftLabel,
  rightLabel,
});

export const sort = (title: string, prompt: string, categories: string[], items: [string, number, string?][]): CategorizeActivity => ({
  type: 'categorize',
  title,
  prompt,
  categories,
  items: items.map(([text, category, explain]) => ({ text, category, explain })),
});

/** Find-the-bug. `fixes[0]` is the correct fix; the component shuffles them. */
export const bug = (title: string, prompt: string, lines: string[], errorLine: number, fixes: string[], explain: string, asCode = false): FindErrorActivity => ({
  type: 'find-error',
  title,
  prompt,
  lines,
  errorLine,
  fixes: fixes.map((text, i) => ({ text, correct: i === 0 })),
  explain,
  asCode,
});

export const fill = (title: string, prompt: string, steps: (string | null)[], answers: string[], distractors: string[], asCode = false): FillMissingActivity => ({
  type: 'fill-missing',
  title,
  prompt,
  steps,
  answers,
  bank: [...answers, ...distractors],
  asCode,
});

export const checklist = (title: string, prompt: string, items: string[]): ChecklistActivity => ({ type: 'checklist', title, prompt, items });

export const world = (cols: number, rows: number, start: [number, number], goal: [number, number], extra: Partial<GridWorld> = {}): GridWorld => ({
  cols,
  rows,
  start,
  goal,
  ...extra,
});

export type { Activity };
