/**
 * The child-facing version of a lesson.
 *
 * Lesson data mixes child wording (written for CodeLab) with wording taken from
 * the teacher-oriented curriculum PDFs ("Instructor guides the whole class…",
 * "Students can…"). The default lesson view speaks to the learner, so this
 * module:
 *  1. uses a hand-written child override when content/child-view.ts has one;
 *  2. otherwise rewrites the PDF's third-person phrases into second person
 *     ("Students can" → "you can") with small, tested rules;
 *  3. replaces code that the PDF prints as prose with a pointer to the
 *     formatted example (content/code-examples.ts).
 * The original wording is never changed: it is shown in "For Teachers".
 * tests/curriculum/child-view.test.ts checks every lesson for teacher wording.
 */
import { CHILD_VIEW } from '../../content/child-view';
import type { Lesson, Vocab } from '../courses/types';

export interface ChildLesson {
  hook: string;
  objectives: string[];
  explain: string[];
  vocab: Vocab[];
  guided: { intro?: string; steps: string[] } | null;
  challengeTask: string;
  challengeSteps?: string[];
  criteria: string[];
  debugIntro: string;
  extension?: string;
  /** What the child makes or sees, or null when it would only repeat an objective. */
  expected: { text: string; kind: 'made' | 'output' } | null;
}

/** Words and phrases that belong to the teacher view, not the child view. */
export const TEACHER_LANGUAGE =
  /(?<!your )\b(instructor|instructor-led|teacher should|ask students|as a class|whole class|class game|demonstrate to the class|classroom delivery|instructor preparation|think-pair-share|google colab|colab|shift\+enter|on the board|students can|students will|students understand|students confirm|students individually|narrates?)\b/i;

const PREFIXES: [RegExp, string][] = [
  [/^Live coding \/ build\. Problem: /, ''],
  [/^Instructor-led: /i, ''],
  [/^Extra guided practice from the session plan: /, 'Extra practice: '],
  [/^Extra practice from the session plan: /, 'Extra practice: '],
  [/^Practice problems from the session plan: /, 'More practice: '],
  [/^Extra test-and-debug pass from the session plan: /, 'Extra testing: '],
  [/^Independent assignment: /, 'Your task: '],
  [/^Coding challenges from the session plan:$/, 'Coding challenges:'],
  [/^Build it step by step \(plan first, then code\):$/, 'Build it step by step (plan first, then code):'],
  [/^Recap these topics together before the challenges:$/, 'Go over these topics before the challenges:'],
  [/^Theory review:$/, 'Go over these ideas:'],
  [/^Build \(from the session plan\):$/, 'Build it step by step:'],
  [/^Theory review \(from the session plan\):$/, 'Go over these ideas:'],
  [/^Revision topics \(from the session plan\):$/, 'Go over these topics:'],
];

/**
 * Rewrite one sentence from the curriculum's third person ("Students can…")
 * into the learner's second person ("you can…"). Text without those phrases
 * is returned unchanged.
 */
export function learnerVoice(text: string): string {
  let t = text;
  for (const [re, to] of PREFIXES) t = t.replace(re, to);
  let changed = false;
  t = t.replace(/(^|: |\. )(By the end: |Learning outcome: )?Students\b/g, (_m, lead: string, label: string | undefined) => {
    changed = true;
    if (label) return `${lead}By the end, you`;
    return `${lead}You`;
  });
  t = t.replace(/\b(students|learners) see\b/g, () => {
    changed = true;
    return 'you see';
  });
  t = t.replace(/^By the end: /, 'By the end, ');
  if (changed) {
    t = t
      .replace(/\btheir own\b/g, 'your own')
      .replace(/\btheir\b/g, 'your')
      .replace(/\bthemselves\b/g, 'yourself')
      .replace(/\bthey\b/g, 'you')
      .replace(/\byou is\b/g, 'you are')
      .replace(/\byou has\b/g, 'you have');
  }
  return t;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** The live-coding steps of the PDF demo, when the lesson's guided steps came from it. */
function demoFromPdf(l: Lesson): boolean {
  const steps = l.session?.liveCoding?.steps ?? l.advanced?.liveCoding?.steps;
  return !!steps && steps.length === l.guided.steps.length && steps.every((s, i) => s === l.guided.steps[i]);
}

export function childLesson(l: Lesson): ChildLesson {
  const o = CHILD_VIEW[l.id] ?? {};
  const objectives = o.objectives ?? l.objectives.map(learnerVoice);

  let guided: ChildLesson['guided'];
  if (o.guided) guided = o.guided;
  else if (l.codeExamples?.length && demoFromPdf(l)) {
    // The PDF printed this demo as code-in-prose; the formatted example shows it properly.
    guided = {
      intro: learnerVoice(l.guided.intro ?? ''),
      steps: [
        `Read the example${l.codeExamples.length > 1 ? 's' : ''} below, line by line, and predict what ${l.codeExamples.length > 1 ? 'they' : 'it'} will do.`,
        'Press “Run This” to load the code into the Python Lab and run it.',
        'Compare the output with your prediction, then change one thing and run it again.',
      ],
    };
  } else guided = { intro: l.guided.intro ? learnerVoice(l.guided.intro) : undefined, steps: l.guided.steps.map(learnerVoice) };
  if (guided && !guided.intro) delete guided.intro;

  let expected: ChildLesson['expected'] = null;
  const expText = o.expected ?? learnerVoice(l.expected);
  const isDup = objectives.some((ob) => norm(ob).includes(norm(expText)) || norm(expText).includes(norm(ob.replace(/^By the end, /, ''))));
  if (o.expected) expected = { text: o.expected, kind: 'made' };
  else if (l.expectedKind !== 'outcome' && !isDup && expText.trim()) expected = { text: expText, kind: l.expectedKind === 'output' ? 'output' : 'made' };
  else if (l.environment && 'expected' in l.environment && l.environment.expected) expected = { text: l.environment.expected, kind: 'output' };

  const vocab = o.vocab ? Object.entries(o.vocab).map(([term, meaning]) => ({ term, meaning })) : l.vocab;
  return {
    hook: o.hook ?? l.hook,
    objectives,
    explain: o.explain ?? l.explain,
    vocab,
    guided: guided && guided.steps.length ? guided : null,
    challengeTask: o.challengeTask ?? learnerVoice(l.challenge.task),
    challengeSteps: o.challengeSteps ?? l.challenge.steps?.map(learnerVoice),
    criteria: o.criteria ?? l.challenge.criteria,
    debugIntro: o.debugIntro ?? l.debug.intro,
    extension: o.extension ?? (l.extension ? learnerVoice(l.extension) : undefined),
    expected,
  };
}

/** Every child-facing string of a lesson, for the teacher-language check. */
export function childStrings(c: ChildLesson): string[] {
  return [
    c.hook,
    ...c.objectives,
    ...c.explain,
    ...c.vocab.flatMap((v) => [v.term, v.meaning]),
    c.guided?.intro ?? '',
    ...(c.guided?.steps ?? []),
    c.challengeTask,
    ...(c.challengeSteps ?? []),
    ...c.criteria,
    c.debugIntro,
    c.extension ?? '',
    c.expected?.text ?? '',
  ].filter(Boolean);
}
