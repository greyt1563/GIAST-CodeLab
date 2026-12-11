/**
 * Learner progress and rewards: the pure, versioned data model.
 *
 * Everything here is a plain function of its inputs (no storage, no clock, no
 * React), so it is unit-tested directly. src/progress/store.ts keeps one
 * LearnerState in IndexedDB (kv key "learner:v1") and calls these functions.
 *
 * Rules (see docs/PROGRESS_AND_REWARDS.md):
 *  - A lesson is complete when the learner presses "I Finished This Lesson"
 *    (manual) or finishes all of its required parts (auto). Opening a lesson
 *    never completes it.
 *  - Every reward is keyed by a stable event id (e.g. "lesson:<id>"), so the
 *    same achievement can never be paid twice.
 *  - Stars per lesson only ever go up.
 *  - Practice days are local calendar dates (YYYY-MM-DD) recorded only for
 *    meaningful actions; streaks are counted in whole calendar days.
 */

export const LEARNER_VERSION = 1;
export const LEARNER_KEY = 'learner:v1';

/** Parts of a lesson that report progress (src/pages/LessonPage.tsx). */
export type LessonPart = 'hands-on' | 'challenge' | 'debug' | 'check' | 'environment';

/** Parts that must all be complete for automatic lesson completion (unchanged from v1.3.0). */
export const REQUIRED_PARTS: LessonPart[] = ['hands-on', 'debug', 'check'];

/** Central point values. */
export const POINTS = {
  lessonComplete: 10,
  activityComplete: 5,
  quizPassed: 10,
  projectComplete: 15,
  badge: 20,
  moduleComplete: 25,
} as const;

export type BadgeId = 'first-program' | 'first-loop' | 'first-game' | 'first-project' | 'three-day-streak' | 'ten-lessons' | 'first-module';

export interface BadgeInfo {
  id: BadgeId;
  name: string;
  icon: string;
  /** How to earn it, in child-friendly words. */
  how: string;
  mandatory: boolean;
}

export const BADGES: BadgeInfo[] = [
  { id: 'first-program', name: 'First Program', icon: '🚀', how: 'Run a program you wrote: press Run in Python Lab, Web Lab or the green flag in Scratch.', mandatory: true },
  { id: 'first-loop', name: 'First Loop', icon: '🔁', how: 'Finish a lesson about loops, or run a Python or JavaScript program that uses a loop.', mandatory: true },
  { id: 'first-game', name: 'First Game', icon: '🎮', how: 'Finish a lesson where you build a game.', mandatory: true },
  { id: 'first-project', name: 'First Project', icon: '🏗️', how: 'Use a lesson’s coding workspace (Scratch, Python Lab or Web Lab) and finish that lesson.', mandatory: true },
  { id: 'three-day-streak', name: 'Three-Day Streak', icon: '🔥', how: 'Practise on 3 days in a row.', mandatory: false },
  { id: 'ten-lessons', name: 'Ten Lessons', icon: '🔟', how: 'Finish 10 lessons.', mandatory: false },
  { id: 'first-module', name: 'Module Master', icon: '🏆', how: 'Finish every lesson in one module or grade.', mandatory: false },
];

export interface Completion {
  at: number;
  /** manual = the button; auto = all required parts finished; legacy = migrated from v1.3.0 progress. */
  how: 'manual' | 'auto' | 'legacy';
}

export interface PointsEntry {
  points: number;
  at: number;
  reason: string;
}

export interface LearnerState {
  version: typeof LEARNER_VERSION;
  /** Completed lessons by lesson id. */
  completions: Record<string, Completion>;
  /** Stars awarded per lesson (1–3). Never decreases. */
  stars: Record<string, number>;
  /** Points ledger keyed by event id: an event can only be paid once. */
  ledger: Record<string, PointsEntry>;
  badges: Partial<Record<BadgeId, { at: number; lessonId?: string }>>;
  /** Unique local dates (YYYY-MM-DD), sorted ascending. */
  practiceDays: string[];
  /** Last lesson opened per course, for Continue Learning. */
  lastLesson: Record<string, { lessonId: string; at: number }>;
  /** Success-criteria ticks per lesson (index list). */
  criteria: Record<string, number[]>;
  /** When v1.3.0 progress was migrated (ms), if it was. */
  migratedAt?: number;
}

export function emptyLearner(): LearnerState {
  return { version: LEARNER_VERSION, completions: {}, stars: {}, ledger: {}, badges: {}, practiceDays: [], lastLesson: {}, criteria: {} };
}

/* ------------------------------------------------------------------ */
/* Validation and migration                                            */
/* ------------------------------------------------------------------ */

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const BADGE_IDS = new Set(BADGES.map((b) => b.id));

/**
 * Turn whatever was stored into a valid LearnerState.
 * Returns `ok: false` when the stored value was present but unusable, so the
 * caller can keep a copy of it before starting again (nothing is discarded silently).
 * Individual bad records are dropped; good records are kept.
 */
export function parseLearner(raw: unknown): { state: LearnerState; ok: boolean; dropped: number } {
  if (raw === undefined || raw === null) return { state: emptyLearner(), ok: true, dropped: 0 };
  if (!isObj(raw) || raw.version !== LEARNER_VERSION) return { state: emptyLearner(), ok: false, dropped: 0 };
  const s = emptyLearner();
  let dropped = 0;
  const each = <T,>(v: unknown, fn: (k: string, x: unknown) => T | undefined, into: Record<string, T>) => {
    if (!isObj(v)) return;
    for (const [k, x] of Object.entries(v)) {
      const r = fn(k, x);
      if (r === undefined) dropped++;
      else into[k] = r;
    }
  };
  each(raw.completions, (_k, x) => (isObj(x) && typeof x.at === 'number' && ['manual', 'auto', 'legacy'].includes(x.how as string) ? { at: x.at, how: x.how as Completion['how'] } : undefined), s.completions);
  each(raw.stars, (_k, x) => (typeof x === 'number' && x >= 1 && x <= 3 ? Math.floor(x) : undefined), s.stars);
  each(raw.ledger, (_k, x) => (isObj(x) && typeof x.points === 'number' && x.points >= 0 && typeof x.at === 'number' ? { points: x.points, at: x.at, reason: String(x.reason ?? '') } : undefined), s.ledger);
  if (isObj(raw.badges))
    for (const [k, x] of Object.entries(raw.badges)) {
      if (BADGE_IDS.has(k as BadgeId) && isObj(x) && typeof x.at === 'number') s.badges[k as BadgeId] = { at: x.at, lessonId: typeof x.lessonId === 'string' ? x.lessonId : undefined };
      else dropped++;
    }
  if (Array.isArray(raw.practiceDays)) s.practiceDays = normaliseDays(raw.practiceDays.filter((d): d is string => typeof d === 'string' && DATE_RE.test(d)));
  each(raw.lastLesson, (_k, x) => (isObj(x) && typeof x.lessonId === 'string' && typeof x.at === 'number' ? { lessonId: x.lessonId, at: x.at } : undefined), s.lastLesson);
  each(raw.criteria, (_k, x) => (Array.isArray(x) ? [...new Set(x.filter((n): n is number => Number.isInteger(n) && n >= 0))].sort((a, b) => a - b) : undefined), s.criteria);
  if (typeof raw.migratedAt === 'number') s.migratedAt = raw.migratedAt;
  return { state: s, ok: true, dropped };
}

/** Per-lesson part progress as stored by v1.3.0 under kv "progress/<lessonId>". */
export type LegacyProgress = Record<string, string>;

/** True when every required part is complete. */
export function partsComplete(p: LegacyProgress | undefined): boolean {
  return !!p && REQUIRED_PARTS.every((k) => p[k] === 'complete');
}

/**
 * Bring v1.3.0 progress into the learner record. Lessons that v1.3.0 showed as
 * complete stay complete (how: "legacy"), and their stars are calculated the
 * same way as new completions. Safe to run more than once.
 */
export function migrateLegacy(state: LearnerState, legacy: Record<string, LegacyProgress>, now: number): LearnerState {
  let s = state;
  for (const [lessonId, p] of Object.entries(legacy)) {
    if (!partsComplete(p) || s.completions[lessonId]) continue;
    s = { ...s, completions: { ...s.completions, [lessonId]: { at: now, how: 'legacy' } } };
    s = raiseStars(s, lessonId, starsFor(true, p));
  }
  return { ...s, migratedAt: s.migratedAt ?? now };
}

/* ------------------------------------------------------------------ */
/* Dates and streaks                                                   */
/* ------------------------------------------------------------------ */

/** The learner's local calendar date. */
export function localDate(ms: number, tzOffsetMinutes = new Date(ms).getTimezoneOffset()): string {
  const d = new Date(ms - tzOffsetMinutes * 60_000);
  return d.toISOString().slice(0, 10);
}

/** Whole days between two YYYY-MM-DD dates (b − a), computed in UTC so daylight saving never matters. */
export function dayDiff(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86_400_000);
}

export function normaliseDays(days: string[]): string[] {
  return [...new Set(days)].sort();
}

/**
 * Current streak: consecutive practice days ending today, or ending yesterday
 * (the streak is still alive until today ends). Dates after "today" (for
 * example after the learner travels to an earlier time zone) count as today.
 */
export function currentStreak(days: string[], today: string): number {
  const set = new Set(days.map((d) => (dayDiff(today, d) > 0 ? today : d)));
  let cursor = set.has(today) ? today : null;
  if (!cursor) {
    const y = shiftDate(today, -1);
    if (!set.has(y)) return 0;
    cursor = y;
  }
  let n = 0;
  while (set.has(cursor)) {
    n++;
    cursor = shiftDate(cursor, -1);
  }
  return n;
}

export function longestStreak(days: string[]): number {
  const sorted = normaliseDays(days);
  let best = 0;
  let run = 0;
  for (let i = 0; i < sorted.length; i++) {
    run = i > 0 && dayDiff(sorted[i - 1], sorted[i]) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}

export function shiftDate(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function recordPractice(state: LearnerState, today: string): LearnerState {
  if (state.practiceDays.includes(today)) return state;
  return { ...state, practiceDays: normaliseDays([...state.practiceDays, today]) };
}

/* ------------------------------------------------------------------ */
/* Stars, points and badges                                            */
/* ------------------------------------------------------------------ */

/**
 * Stars for a lesson:
 *   1 = lesson completed
 *   2 = completed and its main activity (hands-on) completed
 *   3 = completed, main activity completed and the quiz (check) passed
 * Nothing is awarded for a lesson that is not complete.
 */
export function starsFor(completed: boolean, parts: LegacyProgress | undefined): number {
  if (!completed) return 0;
  const activity = parts?.['hands-on'] === 'complete';
  const quiz = parts?.check === 'complete';
  return activity && quiz ? 3 : activity ? 2 : 1;
}

export function raiseStars(state: LearnerState, lessonId: string, stars: number): LearnerState {
  if (stars <= (state.stars[lessonId] ?? 0)) return state;
  return { ...state, stars: { ...state.stars, [lessonId]: Math.min(3, stars) } };
}

/** Pay points for an event once. Negative or repeated awards are ignored. */
export function awardPoints(state: LearnerState, eventId: string, points: number, reason: string, now: number): LearnerState {
  if (state.ledger[eventId] || !(points > 0)) return state;
  return { ...state, ledger: { ...state.ledger, [eventId]: { points, at: now, reason } } };
}

export function awardBadge(state: LearnerState, id: BadgeId, now: number, lessonId?: string): LearnerState {
  if (state.badges[id]) return state;
  const s = { ...state, badges: { ...state.badges, [id]: { at: now, lessonId } } };
  return awardPoints(s, `badge:${id}`, POINTS.badge, `Badge: ${BADGES.find((b) => b.id === id)?.name ?? id}`, now);
}

export const totalPoints = (s: LearnerState) => Object.values(s.ledger).reduce((n, e) => n + e.points, 0);
export const totalStars = (s: LearnerState) => Object.values(s.stars).reduce((n, v) => n + v, 0);

/** Facts about a lesson that badge rules need (from src/progress/tags.ts). */
export interface LessonFacts {
  id: string;
  moduleKey: string;
  loop: boolean;
  game: boolean;
  hasWorkspace: boolean;
}

/** Lesson ids of each module, for the Module Master badge and module points. */
export type ModuleIndex = Record<string, string[]>;

/** Does a program's source contain a loop? (Python for/while, JavaScript for/while/forEach/map.) */
export function codeHasLoop(code: string, language: 'python' | 'javascript' | 'html' | 'scratch'): boolean {
  const src = code.replace(/#.*$/gm, '').replace(/\/\/.*$/gm, '');
  if (language === 'python') return /^\s*(for\s+.+\s+in\s+.+|while\s+.+):/m.test(src);
  if (language === 'javascript' || language === 'html') return /(\bfor\s*\(|\bwhile\s*\(|\.forEach\s*\(|\.map\s*\()/.test(src);
  return false;
}

export interface CompleteInput {
  lesson: LessonFacts;
  parts: LegacyProgress | undefined;
  how: Completion['how'];
  now: number;
  today: string;
  modules: ModuleIndex;
}

/**
 * Mark a lesson complete (idempotent) and pay what it earns. A second call for
 * a completed lesson can only raise its stars (for example after the quiz is
 * passed later); it never pays the completion again.
 */
export function completeLesson(state: LearnerState, input: CompleteInput): LearnerState {
  const { lesson, parts, how, now, today } = input;
  let s = state;
  if (!s.completions[lesson.id]) {
    s = { ...s, completions: { ...s.completions, [lesson.id]: { at: now, how } } };
    s = recordPractice(s, today);
  }
  s = raiseStars(s, lesson.id, starsFor(true, parts));
  s = awardPoints(s, `lesson:${lesson.id}`, POINTS.lessonComplete, 'Lesson completed', now);
  if (lesson.hasWorkspace && parts?.environment) {
    s = awardPoints(s, `project:${lesson.id}`, POINTS.projectComplete, 'Project completed', now);
    s = awardBadge(s, 'first-project', now, lesson.id);
  }
  if (lesson.loop) s = awardBadge(s, 'first-loop', now, lesson.id);
  if (lesson.game) s = awardBadge(s, 'first-game', now, lesson.id);
  const done = Object.keys(s.completions).length;
  if (done >= 10) s = awardBadge(s, 'ten-lessons', now, lesson.id);
  const modLessons = input.modules[lesson.moduleKey] ?? [];
  if (modLessons.length > 0 && modLessons.every((id) => s.completions[id])) {
    s = awardPoints(s, `module:${lesson.moduleKey}`, POINTS.moduleComplete, 'Module completed', now);
    s = awardBadge(s, 'first-module', now, lesson.id);
  }
  return withStreakBadge(s, today, now);
}

/** An activity part was completed in a lesson (hands-on, debug, challenge or the quiz). */
export function completePart(state: LearnerState, lessonId: string, part: LessonPart, now: number, today: string): LearnerState {
  let s = recordPractice(state, today);
  if (part === 'check') s = awardPoints(s, `quiz:${lessonId}`, POINTS.quizPassed, 'Quiz passed', now);
  else if (part !== 'environment') s = awardPoints(s, `activity:${lessonId}/${part}`, POINTS.activityComplete, 'Activity completed', now);
  return withStreakBadge(s, today, now);
}

/** A program was run successfully (Python finished without an error, a Web Lab run, a Scratch green flag). */
export function programRun(state: LearnerState, opts: { code?: string; language: 'python' | 'javascript' | 'html' | 'scratch'; lessonId?: string }, now: number, today: string): LearnerState {
  let s = recordPractice(state, today);
  s = awardBadge(s, 'first-program', now, opts.lessonId);
  if (opts.code && codeHasLoop(opts.code, opts.language)) s = awardBadge(s, 'first-loop', now, opts.lessonId);
  return withStreakBadge(s, today, now);
}

function withStreakBadge(s: LearnerState, today: string, now: number): LearnerState {
  return currentStreak(s.practiceDays, today) >= 3 || longestStreak(s.practiceDays) >= 3 ? awardBadge(s, 'three-day-streak', now) : s;
}

/** The first badge not yet earned (mandatory ones first), for "Next achievement". */
export function nextBadge(state: LearnerState): BadgeInfo | undefined {
  return [...BADGES].sort((a, b) => Number(b.mandatory) - Number(a.mandatory)).find((b) => !state.badges[b.id]);
}

export function setCriteria(state: LearnerState, lessonId: string, ticks: number[]): LearnerState {
  const clean = [...new Set(ticks.filter((n) => Number.isInteger(n) && n >= 0))].sort((a, b) => a - b);
  return { ...state, criteria: { ...state.criteria, [lessonId]: clean } };
}

export function visitLesson(state: LearnerState, courseId: string, lessonId: string, now: number): LearnerState {
  if (state.lastLesson[courseId]?.lessonId === lessonId) return state;
  return { ...state, lastLesson: { ...state.lastLesson, [courseId]: { lessonId, at: now } } };
}

/* ------------------------------------------------------------------ */
/* Progress calculations and Continue Learning                         */
/* ------------------------------------------------------------------ */

export interface ProgressCount {
  done: number;
  total: number;
  percent: number;
}

/** Progress from completed lesson ids. Ids that are not in the list (archived or unknown lessons) are ignored. */
export function progressOf(lessonIds: string[], completed: (id: string) => boolean): ProgressCount {
  const unique = [...new Set(lessonIds)];
  const done = unique.filter(completed).length;
  const total = unique.length;
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
}

export type ContinueTarget = { kind: 'start' | 'resume' | 'next'; lessonId: string } | { kind: 'all-done' } | { kind: 'empty' };

/**
 * Which lesson to open for "Continue Learning" in one course (lessonIds in course order):
 *  1. the last opened lesson, if it is not finished;
 *  2. otherwise the next unfinished lesson after it (then any unfinished one before it);
 *  3. with no history, the first unfinished lesson ("start" if nothing is done yet);
 *  4. "all-done" when every lesson is finished. Never returns an id outside lessonIds.
 */
export function continueTarget(lessonIds: string[], completed: (id: string) => boolean, last?: string): ContinueTarget {
  if (!lessonIds.length) return { kind: 'empty' };
  const firstOpen = lessonIds.find((id) => !completed(id));
  if (!firstOpen) return { kind: 'all-done' };
  const i = last ? lessonIds.indexOf(last) : -1;
  if (i >= 0) {
    if (!completed(lessonIds[i])) return { kind: 'resume', lessonId: lessonIds[i] };
    const after = lessonIds.slice(i + 1).find((id) => !completed(id));
    return { kind: 'next', lessonId: after ?? firstOpen };
  }
  return { kind: lessonIds.some(completed) ? 'next' : 'start', lessonId: firstOpen };
}

/**
 * Merge a learner record from a backup into the current one without losing
 * anything from either: completions keep the earliest date, stars and badges
 * keep the best, the points ledger is a union by event id (so nothing is paid
 * twice), practice days are a union, last lessons keep the most recent.
 */
export function mergeLearners(a: LearnerState, b: LearnerState): LearnerState {
  const completions = { ...b.completions, ...a.completions };
  for (const [id, c] of Object.entries(b.completions)) if (a.completions[id] && c.at < a.completions[id].at) completions[id] = c;
  const stars = { ...a.stars };
  for (const [id, n] of Object.entries(b.stars)) stars[id] = Math.max(stars[id] ?? 0, n);
  const badges = { ...b.badges, ...a.badges };
  const lastLesson = { ...a.lastLesson };
  for (const [c, v] of Object.entries(b.lastLesson)) if (!lastLesson[c] || v.at > lastLesson[c].at) lastLesson[c] = v;
  const criteria = { ...a.criteria };
  for (const [id, t] of Object.entries(b.criteria)) criteria[id] = [...new Set([...(criteria[id] ?? []), ...t])].sort((x, y) => x - y);
  return {
    ...a,
    completions,
    stars,
    ledger: { ...b.ledger, ...a.ledger },
    badges,
    practiceDays: normaliseDays([...a.practiceDays, ...b.practiceDays]),
    lastLesson,
    criteria,
    migratedAt: a.migratedAt ?? b.migratedAt,
  };
}
