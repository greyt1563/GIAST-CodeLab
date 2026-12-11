/**
 * Builds the Course → Module → Lesson tree from:
 *  - content/source/*.pdf-extract.json  (text extracted from the GIAST PDFs)
 *  - content/<course>/m*.ts              (GIAST CodeLab lesson content)
 *  - content/courses.ts                  (course and module descriptions)
 */
import lbSource from '../../content/source/logic-bloom.pdf-extract.json';
import yiSource from '../../content/source/young-innovators.pdf-extract.json';
import fpSource from '../../content/source/foundation.pdf-extract.json';
import advSource from '../../content/source/advanced.pdf-extract.json';
import { ADVANCED_CONTENT } from '../../content/advanced';
import { COURSE_META, type CourseMeta } from '../../content/courses';
import { CODE_EXAMPLES } from '../../content/code-examples';
import type {
  AdvancedLessonContent,
  AdvancedSession,
  AdvancedSessionType,
  AdvancedSourceWeek,
  Course,
  CourseId,
  FoundationLessonContent,
  FoundationSession,
  FoundationSourceWeek,
  Lesson,
  LessonContent,
  Module,
  SessionType,
  SourceWeek,
} from './types';

import { lessons as lb1 } from '../../content/logic-bloom/m1-code-explorers';
import { lessons as lb2 } from '../../content/logic-bloom/m2-digital-storytellers';
import { lessons as lb3 } from '../../content/logic-bloom/m3-game-makers';
import { lessons as lb4 } from '../../content/logic-bloom/m4-creative-studio';
import { lessons as lb5 } from '../../content/logic-bloom/m5-tech-explorers';
import { lessons as lb6 } from '../../content/logic-bloom/m6-young-creators';
import { lessons as yi1 } from '../../content/young-innovators/m1-innovator-orientation';
import { lessons as yi2 } from '../../content/young-innovators/m2-scratch-studio';
import { lessons as yi3 } from '../../content/young-innovators/m3-game-design';
import { lessons as yi4 } from '../../content/young-innovators/m4-digital-art';
import { lessons as yi5 } from '../../content/young-innovators/m5-simulations';
import { lessons as yi6 } from '../../content/young-innovators/m6-ai-literacy';
import { lessons as yi7 } from '../../content/young-innovators/m7-engineering';
import { lessons as yi8 } from '../../content/young-innovators/m8-python';
import { lessons as yi9 } from '../../content/young-innovators/m9-capstone';
import { lessons as fp1 } from '../../content/foundation/grade-1';
import { lessons as fp2 } from '../../content/foundation/grade-2';
import { lessons as fp3 } from '../../content/foundation/grade-3';
import { lessons as fp4 } from '../../content/foundation/grade-4';

type ScratchEraCourse = Exclude<CourseId, 'foundation' | 'advanced'>;

const CONTENT: Record<ScratchEraCourse, LessonContent[]> = {
  'logic-bloom': [...lb1, ...lb2, ...lb3, ...lb4, ...lb5, ...lb6],
  'young-innovators': [...yi1, ...yi2, ...yi3, ...yi4, ...yi5, ...yi6, ...yi7, ...yi8, ...yi9],
};

export const FOUNDATION_CONTENT: FoundationLessonContent[] = [...fp1, ...fp2, ...fp3, ...fp4];
export const FOUNDATION_SOURCE: FoundationSourceWeek[] = (fpSource as unknown as { weeks: FoundationSourceWeek[] }).weeks;

const SOURCE: Record<ScratchEraCourse, SourceWeek[]> = {
  'logic-bloom': (lbSource as { weeks: SourceWeek[] }).weeks,
  'young-innovators': (yiSource as { weeks: SourceWeek[] }).weeks,
};

export const weekSlug = (week: number) => `week-${String(week).padStart(2, '0')}`;

/** Turn PDF title case like "Meet Scratchjr" into a tidy title, without changing meaning. */
function tidyTitle(title: string): string {
  return title.replace(/\s+/g, ' ').trim();
}

function buildLesson(meta: CourseMeta, src: SourceWeek, content: LessonContent): Lesson {
  const mod = meta.modules.find((m) => src.week >= m.weekStart && src.week <= m.weekEnd);
  if (!mod) throw new Error(`No module for ${meta.id} week ${src.week}`);
  const o = content.overrides ?? {};
  const vocabTerms = Object.keys(content.vocab);
  return {
    id: `${meta.id}/${weekSlug(src.week)}`,
    course: meta.id,
    moduleSlug: mod.slug,
    moduleNumber: mod.number,
    moduleName: mod.name,
    week: src.week,
    slug: weekSlug(src.week),
    title: tidyTitle(o.title ?? src.title),
    hook: o.hook ?? src.hook ?? '',
    objectives: o.objectives ?? src.objectives,
    concepts: src.concepts,
    explain: content.explain,
    vocab: vocabTerms.map((term) => ({ term, meaning: content.vocab[term] })),
    guided: content.guided,
    handsOn: content.handsOn,
    environment: content.environment,
    challenge: content.challenge,
    debug: content.debug,
    check: content.check,
    extension: o.extension ?? content.extension ?? src.extension,
    expected: content.expected,
    expectedKind: 'made',
    nextWeek: o.nextWeek ?? src.nextWeek,
    helperTip: {
      misconception: o.misconception ?? src.misconception,
      coaching: o.coaching ?? src.coaching,
    },
    platform: content.platform,
    activityLabel: content.activityLabel,
    approvedChange: content.approvedChange,
    adaptation: content.adaptation,
    source: { pdf: meta.sourcePdf, page: src.sourcePage, pdfTitle: src.title },
  };
}

/** Weeks the PDF lays out as revision slides but which are showcase sessions. */
const SHOWCASE_WEEKS = new Set([44, 48, 60]);

export function sessionTypeOf(src: FoundationSourceWeek): SessionType {
  if (src.introLabel === 'Assessment Focus') return 'assessment';
  if (src.introLabel === 'Project Goal') return 'project';
  if (src.introLabel === 'Session Focus') return SHOWCASE_WEEKS.has(src.week) ? 'showcase' : 'revision';
  return 'standard';
}

/**
 * Suggested split of each 2-hour class. The PDF gives the parts of each session
 * type (slide legend, page 7) but not their minutes; these splits are GIAST
 * CodeLab's and always add up to 120 minutes.
 */
export const TIME_PLANS: Record<SessionType, { part: string; minutes: number }[]> = {
  standard: [
    { part: 'Warm-up and recap', minutes: 10 },
    { part: 'Concepts', minutes: 20 },
    { part: 'Live coding (instructor-led)', minutes: 25 },
    { part: 'Guided practice', minutes: 30 },
    { part: 'Independent practice and assignment start', minutes: 25 },
    { part: 'Wrap-up and learning-outcome check', minutes: 10 },
  ],
  project: [
    { part: 'Project goal and planning', minutes: 15 },
    { part: 'Build steps', minutes: 50 },
    { part: 'Test and debug', minutes: 25 },
    { part: 'Present and peer review', minutes: 20 },
    { part: 'Wrap-up and assignment', minutes: 10 },
  ],
  revision: [
    { part: 'Revision topics recap', minutes: 20 },
    { part: 'Practice problems', minutes: 30 },
    { part: 'Coding challenges', minutes: 40 },
    { part: 'Mock review and Q&A', minutes: 20 },
    { part: 'Wrap-up and reflection', minutes: 10 },
  ],
  assessment: [
    { part: 'Briefing (low-stakes, no pressure)', minutes: 5 },
    { part: 'Theory review', minutes: 15 },
    { part: 'Live coding challenge', minutes: 15 },
    { part: 'Practical coding test', minutes: 50 },
    { part: 'Quiz questions', minutes: 20 },
    { part: 'Self-check against the rubric', minutes: 15 },
  ],
  showcase: [
    { part: 'Final polish and testing', minutes: 30 },
    { part: 'Rehearsal with a partner', minutes: 20 },
    { part: 'Presentations', minutes: 45 },
    { part: 'Peer feedback', minutes: 15 },
    { part: 'Reflection and celebration', minutes: 10 },
  ],
};

function foundationLesson(meta: CourseMeta, src: FoundationSourceWeek, content: FoundationLessonContent, next?: FoundationSourceWeek): Lesson {
  const mod = meta.modules.find((m) => src.week >= m.weekStart && src.week <= m.weekEnd);
  if (!mod) throw new Error(`No grade for foundation week ${src.week}`);
  const month = mod.months?.find((m) => src.week >= m.weekStart && src.week <= m.weekEnd);
  if (!month || month.number !== src.month) throw new Error(`Month mismatch for foundation week ${src.week}`);
  const type = sessionTypeOf(src);
  const { week: _w, sourcePage: _p, title: _t, ...rest } = src;
  const session: FoundationSession = { ...rest, type, timePlan: TIME_PLANS[type], monthName: `Month ${month.number}: ${month.name}` };
  const guided =
    content.guided ??
    (src.liveCoding
      ? { intro: src.liveCoding.problem, steps: src.liveCoding.steps?.length ? src.liveCoding.steps : [src.liveCoding.problem] }
      : src.buildSteps
        ? { intro: 'Build it step by step (plan first, then code):', steps: src.buildSteps }
        : src.revisionTopics
          ? { intro: 'Recap these topics together before the challenges:', steps: src.revisionTopics }
          : { intro: 'Theory review:', steps: src.theoryReview ?? [src.intro] });
  const task =
    content.challenge.task ??
    src.assignment ??
    (src.practicalTest ? `Practical coding test: ${src.practicalTest}` : src.codingChallenges ? 'Coding challenges from the session plan:' : src.intro);
  const vocabTerms = Object.keys(content.vocab);
  return {
    id: `${meta.id}/${weekSlug(src.week)}`,
    course: meta.id,
    moduleSlug: mod.slug,
    moduleNumber: mod.number,
    moduleName: mod.name,
    week: src.week,
    slug: weekSlug(src.week),
    title: tidyTitle(src.title),
    hook: content.hook,
    objectives: [src.intro, ...(src.learningOutcome ? [`By the end: ${src.learningOutcome}`] : [])],
    concepts: src.concepts?.join('; '),
    explain: content.explain,
    vocab: vocabTerms.map((term) => ({ term, meaning: content.vocab[term] })),
    guided,
    handsOn: content.handsOn,
    environment: content.environment,
    challenge: {
      task,
      steps: content.challenge.steps ?? (!content.challenge.task && !src.assignment && src.codingChallenges ? src.codingChallenges : undefined),
      criteria: content.challenge.criteria,
      activity: content.challenge.activity,
    },
    debug: content.debug,
    check: content.check,
    extension:
      content.extension ??
      (src.guidedPractice?.length
        ? `Extra practice from the session plan: ${src.guidedPractice.join('; ')}.`
        : src.practiceProblems?.length
          ? `Practice problems from the session plan: ${src.practiceProblems.join('; ')}.`
          : 'Show your work to someone at home, explain how it works, and note one thing you would improve next.'),
    expected: content.expected ?? src.liveCoding?.expectedOutput ?? src.learningOutcome ?? src.intro,
    expectedKind: content.expected ? 'made' : 'output',
    nextWeek: next ? `Week ${next.week}: ${tidyTitle(next.title)}` : undefined,
    helperTip: {},
    platform: content.platform,
    activityLabel: content.activityLabel,
    adaptation: content.adaptation,
    source: { pdf: meta.sourcePdf, page: src.sourcePage, pdfTitle: src.title },
    session,
  };
}

/* ---------------- Advanced Program (ages 13–14) ---------------- */

export const ADVANCED_SOURCE: AdvancedSourceWeek[] = (advSource as unknown as { weeks: AdvancedSourceWeek[] }).weeks;
export { ADVANCED_CONTENT };

/**
 * Suggested split of each Advanced session. The PDF names the parts of each
 * session type (page 7) but gives no minutes; these splits are GIAST CodeLab's
 * suggestion (120 minutes, like the Foundation Program) and teachers may change them.
 */
export const ADVANCED_TIME_PLANS: Record<AdvancedSessionType, { part: string; minutes: number }[]> = {
  class: [
    { part: 'Objective and why it matters', minutes: 10 },
    { part: 'Concepts', minutes: 20 },
    { part: 'Guided practice', minutes: 25 },
    { part: 'Live coding / build (instructor demonstrates, students follow)', minutes: 35 },
    { part: 'Assignment start', minutes: 20 },
    { part: 'Learning-outcome check', minutes: 10 },
  ],
  project: [
    { part: 'Goal and plan', minutes: 15 },
    { part: 'Build', minutes: 50 },
    { part: 'Test & debug', minutes: 25 },
    { part: 'Improve', minutes: 15 },
    { part: 'Present', minutes: 15 },
  ],
  revision: [
    { part: 'Revision topics', minutes: 20 },
    { part: 'Practice problems', minutes: 25 },
    { part: 'Coding challenges', minutes: 45 },
    { part: 'Mock review / Q&A', minutes: 20 },
    { part: 'Reflection', minutes: 10 },
  ],
  assessment: [
    { part: 'Briefing and theory review', minutes: 20 },
    { part: 'Practical coding test', minutes: 45 },
    { part: 'Live coding challenge', minutes: 20 },
    { part: 'Debugging task', minutes: 25 },
    { part: 'Rubric self-check and feedback', minutes: 10 },
  ],
};

export const ADVANCED_TYPE_NAME: Record<AdvancedSessionType, string> = {
  class: 'Class session',
  project: 'Project session',
  revision: 'Revision session',
  assessment: 'Assessment',
};

function advancedLesson(meta: CourseMeta, src: AdvancedSourceWeek, content: AdvancedLessonContent, next?: AdvancedSourceWeek): Lesson {
  const mod = meta.modules.find((m) => src.week >= m.weekStart && src.week <= m.weekEnd);
  if (!mod || mod.number !== src.module) throw new Error(`Module mismatch for advanced week ${src.week}`);
  const month = mod.months?.find((m) => src.week >= m.weekStart && src.week <= m.weekEnd);
  if (!month || month.number !== src.month || month.name !== src.monthName) throw new Error(`Month mismatch for advanced week ${src.week}`);
  const { week: _w, sourcePage: _p, title: _t, ...rest } = src;
  const session: AdvancedSession = { ...rest, timePlan: ADVANCED_TIME_PLANS[src.type] };
  const objectives =
    src.type === 'class'
      ? [src.objective!, ...(src.whyItMatters ? [`Why it matters: ${src.whyItMatters}`] : [])]
      : src.type === 'project'
        ? [`Project goal: ${src.projectGoal}`]
        : src.type === 'assessment'
          ? [`Assessment focus: ${src.assessmentFocus}`]
          : [`Revise: ${src.revisionTopics?.join('; ')}`];
  objectives.push(`Learning outcome: ${src.learningOutcome}`);
  const guided = src.liveCoding
    ? { intro: `Live coding / build. Problem: ${src.liveCoding.problem}`, steps: src.liveCoding.steps }
    : src.build
      ? { intro: 'Build (from the session plan):', steps: src.build }
      : src.theoryReview
        ? { intro: 'Theory review (from the session plan):', steps: src.theoryReview }
        : { intro: 'Revision topics (from the session plan):', steps: src.revisionTopics ?? [] };
  const task =
    content.challenge.task ??
    (src.assignment
      ? `Independent assignment: ${src.assignment}`
      : src.improve
        ? `Improve: ${src.improve} Then present: ${src.present}`
        : src.practicalTest
          ? `Practical coding test: ${src.practicalTest}`
          : 'Coding challenges from the session plan:');
  const steps = content.challenge.steps ?? (!content.challenge.task && !src.assignment && !src.improve && !src.practicalTest ? src.codingChallenges : undefined);
  const extension =
    content.extension ??
    (src.guidedPractice?.length
      ? `Extra guided practice from the session plan: ${src.guidedPractice.join('; ')}.`
      : src.practiceProblems?.length
        ? `Practice problems from the session plan: ${src.practiceProblems.join('; ')}.`
        : src.liveChallenge
          ? `Live coding challenge: ${src.liveChallenge}`
          : src.testDebug?.length
            ? `Extra test-and-debug pass from the session plan: ${src.testDebug.join('; ')}.`
            : 'Add one improvement of your own, test it, and explain it to a classmate.');
  return {
    id: `${meta.id}/${weekSlug(src.week)}`,
    course: meta.id,
    moduleSlug: mod.slug,
    moduleNumber: mod.number,
    moduleName: mod.name,
    week: src.week,
    slug: weekSlug(src.week),
    title: tidyTitle(src.title),
    hook: content.hook,
    objectives,
    concepts: src.concepts?.join('; '),
    explain: content.explain,
    vocab: Object.keys(content.vocab).map((term) => ({ term, meaning: content.vocab[term] })),
    guided,
    handsOn: content.handsOn,
    environment: content.environment,
    challenge: { task, steps, criteria: content.challenge.criteria, activity: content.challenge.activity },
    debug: content.debug,
    check: content.check,
    extension,
    expected: src.liveCoding?.expectedOutput || src.learningOutcome,
    expectedKind: src.liveCoding?.expectedOutput ? 'made' : 'outcome',
    nextWeek: next ? `Week ${next.week}: ${tidyTitle(next.title)}` : undefined,
    helperTip: {},
    platform: content.platform,
    activityLabel: content.activityLabel,
    adaptation: content.adaptation,
    source: { pdf: meta.sourcePdf, page: src.sourcePage, pdfTitle: src.title },
    advanced: session,
  };
}

function buildAdvancedLessons(meta: CourseMeta): Lesson[] {
  const contentByWeek = new Map(ADVANCED_CONTENT.map((c) => [c.week, c]));
  const sorted = ADVANCED_SOURCE.slice().sort((a, b) => a.week - b.week);
  return sorted.map((src, i) => {
    const content = contentByWeek.get(src.week);
    if (!content) throw new Error(`Missing lesson content for advanced week ${src.week}`);
    return advancedLesson(meta, src, content, sorted[i + 1]);
  });
}

function buildCourse(meta: CourseMeta): Course {
  const lessons =
    meta.id === 'foundation'
      ? buildFoundationLessons(meta)
      : meta.id === 'advanced'
        ? buildAdvancedLessons(meta)
        : buildScratchEraLessons(meta as CourseMeta & { id: ScratchEraCourse });
  const modules: Module[] = meta.modules.map((m) => ({
    course: meta.id,
    number: m.number,
    slug: m.slug,
    name: m.name,
    theme: m.theme,
    description: m.description,
    goals: m.goals,
    milestone: m.milestone,
    weekStart: m.weekStart,
    weekEnd: m.weekEnd,
    sourcePage: m.sourcePage,
    approvedChange: m.approvedChange,
    pdfName: m.pdfName,
    months: m.months,
    lessons: lessons.filter((l) => l.moduleSlug === m.slug).map((l) => (CODE_EXAMPLES[l.id] ? { ...l, codeExamples: CODE_EXAMPLES[l.id] } : l)),
  }));
  return {
    id: meta.id,
    name: meta.name,
    tagline: meta.tagline,
    age: meta.age,
    durationWeeks: meta.durationWeeks,
    description: meta.description,
    outcomes: meta.outcomes,
    colour: meta.colour,
    sourcePdf: meta.sourcePdf,
    unitLabel: meta.unitLabel,
    facts: meta.facts,
    pickThis: meta.pickThis,
    difference: meta.difference,
    modules,
  };
}

function buildFoundationLessons(meta: CourseMeta): Lesson[] {
  const contentByWeek = new Map(FOUNDATION_CONTENT.map((c) => [c.week, c]));
  const sorted = FOUNDATION_SOURCE.slice().sort((a, b) => a.week - b.week);
  return sorted.map((src, i) => {
    const content = contentByWeek.get(src.week);
    if (!content) throw new Error(`Missing lesson content for foundation week ${src.week}`);
    return foundationLesson(meta, src, content, sorted[i + 1]);
  });
}

function buildScratchEraLessons(meta: CourseMeta & { id: ScratchEraCourse }): Lesson[] {
  const contentByWeek = new Map(CONTENT[meta.id].map((c) => [c.week, c]));
  return SOURCE[meta.id]
    .slice()
    .sort((a, b) => a.week - b.week)
    .map((src) => {
      const content = contentByWeek.get(src.week);
      if (!content) throw new Error(`Missing lesson content for ${meta.id} week ${src.week}`);
      return buildLesson(meta, src, content);
    });
}

export const COURSES: Course[] = COURSE_META.map(buildCourse);

export const ALL_LESSONS: Lesson[] = COURSES.flatMap((c) => c.modules.flatMap((m) => m.lessons));

export function getCourse(id: string | undefined): Course | undefined {
  return COURSES.find((c) => c.id === id);
}

export function getModule(courseId: string | undefined, moduleSlug: string | undefined): Module | undefined {
  return getCourse(courseId)?.modules.find((m) => m.slug === moduleSlug);
}

export function getLesson(courseId: string | undefined, moduleSlug: string | undefined, slug: string | undefined): Lesson | undefined {
  return getModule(courseId, moduleSlug)?.lessons.find((l) => l.slug === slug);
}

/** Previous and next lesson within the same course (crossing module boundaries). */
export function getNeighbours(lesson: Lesson): { prev?: Lesson; next?: Lesson } {
  const list = ALL_LESSONS.filter((l) => l.course === lesson.course);
  const i = list.findIndex((l) => l.id === lesson.id);
  return { prev: list[i - 1], next: list[i + 1] };
}

export function lessonPath(l: Pick<Lesson, 'course' | 'moduleSlug' | 'slug'>): string {
  return `/courses/${l.course}/modules/${l.moduleSlug}/${l.slug}`;
}

export function modulePath(m: Pick<Module, 'course' | 'slug'>): string {
  return `/courses/${m.course}/modules/${m.slug}`;
}

export function coursePath(id: CourseId): string {
  return `/courses/${id}`;
}
