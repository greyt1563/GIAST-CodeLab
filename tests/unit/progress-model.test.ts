/** Unit tests for the learner progress and rewards model (src/progress/model.ts). */
import { describe, expect, it } from 'vitest';
import {
  BADGES,
  codeHasLoop,
  completeLesson,
  completePart,
  continueTarget,
  currentStreak,
  dayDiff,
  emptyLearner,
  LEARNER_VERSION,
  localDate,
  longestStreak,
  mergeLearners,
  migrateLegacy,
  nextBadge,
  parseLearner,
  partsComplete,
  POINTS,
  programRun,
  progressOf,
  setCriteria,
  shiftDate,
  starsFor,
  totalPoints,
  totalStars,
  type LessonFacts,
} from '../../src/progress/model';
import { factsFor, lessonFacts, moduleIndex } from '../../src/progress/tags';
import { ALL_LESSONS } from '../../src/courses';

const NOW = Date.UTC(2026, 11, 11, 12);
const TODAY = '2026-12-11';
const facts = (over: Partial<LessonFacts> = {}): LessonFacts => ({ id: 'x/week-01', moduleKey: 'x/m1', loop: false, game: false, hasWorkspace: false, ...over });
const ALL = { 'hands-on': 'complete', debug: 'complete', check: 'complete' };

describe('lesson completion', () => {
  it('opening a lesson (no parts) never completes it automatically', () => {
    expect(partsComplete(undefined)).toBe(false);
    expect(partsComplete({})).toBe(false);
    expect(partsComplete({ 'hands-on': 'complete', debug: 'complete' })).toBe(false);
    expect(partsComplete(ALL)).toBe(true);
  });

  it('completing is idempotent: points are paid once and stars only go up', () => {
    let s = completeLesson(emptyLearner(), { lesson: facts(), parts: {}, how: 'manual', now: NOW, today: TODAY, modules: {} });
    expect(s.completions['x/week-01'].how).toBe('manual');
    expect(s.stars['x/week-01']).toBe(1);
    const p1 = totalPoints(s);
    s = completeLesson(s, { lesson: facts(), parts: ALL, how: 'auto', now: NOW + 1, today: TODAY, modules: {} });
    expect(s.completions['x/week-01'].how).toBe('manual');
    expect(s.stars['x/week-01']).toBe(3);
    expect(totalPoints(s)).toBe(p1);
    s = completeLesson(s, { lesson: facts(), parts: {}, how: 'manual', now: NOW + 2, today: TODAY, modules: {} });
    expect(s.stars['x/week-01']).toBe(3);
    expect(totalPoints(s)).toBe(p1);
  });

  it('stars: 1 complete, 2 with the activity, 3 with activity and quiz; 0 when not complete', () => {
    expect(starsFor(false, ALL)).toBe(0);
    expect(starsFor(true, {})).toBe(1);
    expect(starsFor(true, { 'hands-on': 'complete' })).toBe(2);
    expect(starsFor(true, { 'hands-on': 'complete', check: 'complete' })).toBe(3);
    expect(starsFor(true, { check: 'complete' })).toBe(1);
  });

  it('pays lesson, project and module points and the matching badges once', () => {
    const modules = { 'x/m1': ['x/week-01', 'x/week-02'] };
    let s = completeLesson(emptyLearner(), { lesson: facts({ hasWorkspace: true, loop: true }), parts: { environment: 'in-progress' }, how: 'manual', now: NOW, today: TODAY, modules });
    expect(s.ledger['lesson:x/week-01'].points).toBe(POINTS.lessonComplete);
    expect(s.ledger['project:x/week-01'].points).toBe(POINTS.projectComplete);
    expect(s.badges['first-project']).toBeTruthy();
    expect(s.badges['first-loop']).toBeTruthy();
    expect(s.badges['first-module']).toBeUndefined();
    s = completeLesson(s, { lesson: facts({ id: 'x/week-02', game: true }), parts: {}, how: 'auto', now: NOW, today: TODAY, modules });
    expect(s.badges['first-game']).toBeTruthy();
    expect(s.ledger['module:x/m1'].points).toBe(POINTS.moduleComplete);
    expect(s.badges['first-module']).toBeTruthy();
    const badgePoints = Object.keys(s.badges).length * POINTS.badge;
    expect(totalPoints(s)).toBe(2 * POINTS.lessonComplete + POINTS.projectComplete + POINTS.moduleComplete + badgePoints);
  });

  it('parts pay once each; the quiz pays quiz points', () => {
    let s = completePart(emptyLearner(), 'x/week-01', 'check', NOW, TODAY);
    s = completePart(s, 'x/week-01', 'check', NOW, TODAY);
    s = completePart(s, 'x/week-01', 'hands-on', NOW, TODAY);
    s = completePart(s, 'x/week-01', 'environment', NOW, TODAY);
    expect(s.ledger['quiz:x/week-01'].points).toBe(POINTS.quizPassed);
    expect(s.ledger['activity:x/week-01/hands-on'].points).toBe(POINTS.activityComplete);
    expect(Object.keys(s.ledger)).toHaveLength(2);
    expect(s.practiceDays).toEqual([TODAY]);
  });

  it('the four mandatory badges exist and first program / first loop come from runs', () => {
    expect(BADGES.filter((b) => b.mandatory).map((b) => b.id)).toEqual(['first-program', 'first-loop', 'first-game', 'first-project']);
    let s = programRun(emptyLearner(), { code: 'print(1)', language: 'python' }, NOW, TODAY);
    expect(s.badges['first-program']).toBeTruthy();
    expect(s.badges['first-loop']).toBeUndefined();
    s = programRun(s, { code: 'for i in range(3):\n    print(i)', language: 'python' }, NOW, TODAY);
    expect(s.badges['first-loop']).toBeTruthy();
    expect(totalPoints(s)).toBe(2 * POINTS.badge);
  });

  it('codeHasLoop ignores loops in comments', () => {
    expect(codeHasLoop('# for x in y:\nprint(1)', 'python')).toBe(false);
    expect(codeHasLoop('while True:\n  break', 'python')).toBe(true);
    expect(codeHasLoop('// for (;;)\n[1].forEach(f)', 'javascript')).toBe(true);
    expect(codeHasLoop('x = 1', 'javascript')).toBe(false);
  });

  it('nextBadge offers mandatory badges first', () => {
    expect(nextBadge(emptyLearner())?.id).toBe('first-program');
    const s = programRun(emptyLearner(), { language: 'scratch' }, NOW, TODAY);
    expect(nextBadge(s)?.id).toBe('first-loop');
  });
});

describe('dates and streaks', () => {
  it('uses local calendar dates', () => {
    // 23:30 UTC on Dec 11 is Dec 12 in UTC+1 (offset −60) and Dec 11 in UTC−5 (offset 300).
    const t = Date.UTC(2026, 11, 11, 23, 30);
    expect(localDate(t, -60)).toBe('2026-12-12');
    expect(localDate(t, 300)).toBe('2026-12-11');
  });

  it('counts whole days across daylight-saving and month/year ends', () => {
    expect(dayDiff('2026-03-28', '2026-03-30')).toBe(2);
    expect(dayDiff('2026-12-31', '2027-01-01')).toBe(1);
    expect(shiftDate('2024-03-01', -1)).toBe('2024-02-29');
  });

  it('streak is alive until today ends, broken by a missed day, never double-counts a day', () => {
    expect(currentStreak([], TODAY)).toBe(0);
    expect(currentStreak(['2026-12-09', '2026-12-10', '2026-12-11', '2026-12-11'], TODAY)).toBe(3);
    expect(currentStreak(['2026-12-09', '2026-12-10'], TODAY)).toBe(2);
    expect(currentStreak(['2026-12-08', '2026-12-09'], TODAY)).toBe(0);
    expect(currentStreak(['2026-12-12'], TODAY)).toBe(1);
    expect(longestStreak(['2026-01-01', '2026-01-02', '2026-01-03', '2026-02-01'])).toBe(3);
  });

  it('awards the three-day streak badge', () => {
    let s = emptyLearner();
    for (const d of ['2026-12-09', '2026-12-10', '2026-12-11']) s = completePart(s, 'x/week-01', 'debug', NOW, d);
    expect(s.badges['three-day-streak']).toBeTruthy();
  });
});

describe('stored record: parse, migrate, merge', () => {
  it('parses an empty record and rejects a wrong version', () => {
    expect(parseLearner(undefined).ok).toBe(true);
    expect(parseLearner({ version: 99 }).ok).toBe(false);
    expect(parseLearner('garbage').ok).toBe(false);
  });

  it('drops only the bad records', () => {
    const r = parseLearner({
      version: LEARNER_VERSION,
      completions: { a: { at: 1, how: 'manual' }, b: { at: 'x', how: 'manual' } },
      stars: { a: 2, b: 9 },
      ledger: { 'lesson:a': { points: 10, at: 1, reason: 'r' }, bad: { points: -5, at: 1 } },
      badges: { 'first-game': { at: 1 }, 'made-up': { at: 1 } },
      practiceDays: ['2026-12-11', 'nope', '2026-12-10'],
      criteria: { a: [2, 0, 2, -1] },
    });
    expect(r.ok).toBe(true);
    expect(Object.keys(r.state.completions)).toEqual(['a']);
    expect(r.state.stars).toEqual({ a: 2 });
    expect(Object.keys(r.state.ledger)).toEqual(['lesson:a']);
    expect(Object.keys(r.state.badges)).toEqual(['first-game']);
    expect(r.state.practiceDays).toEqual(['2026-12-10', '2026-12-11']);
    expect(r.state.criteria.a).toEqual([0, 2]);
    expect(r.dropped).toBe(4);
  });

  it('migrates v1.3.0 progress: completed lessons stay complete with stars, partial ones do not complete', () => {
    const s = migrateLegacy(emptyLearner(), { a: ALL, b: { 'hands-on': 'complete' } }, NOW);
    expect(s.completions.a.how).toBe('legacy');
    expect(s.stars.a).toBe(3);
    expect(s.completions.b).toBeUndefined();
    expect(s.migratedAt).toBe(NOW);
    expect(migrateLegacy(s, { a: ALL }, NOW + 5)).toEqual(s);
  });

  it('merges two records without losing anything or paying twice', () => {
    const a = completeLesson(emptyLearner(), { lesson: facts(), parts: {}, how: 'manual', now: NOW, today: TODAY, modules: {} });
    const b = completeLesson(emptyLearner(), { lesson: facts(), parts: ALL, how: 'auto', now: NOW - 1000, today: '2026-12-10', modules: {} });
    const m = mergeLearners(a, setCriteria(b, 'x/week-01', [1]));
    expect(m.completions['x/week-01'].at).toBe(NOW - 1000);
    expect(m.stars['x/week-01']).toBe(3);
    expect(m.ledger['lesson:x/week-01']).toBeTruthy();
    expect(totalPoints(m)).toBe(POINTS.lessonComplete);
    expect(m.practiceDays).toEqual(['2026-12-10', TODAY]);
    expect(m.criteria['x/week-01']).toEqual([1]);
    expect(totalStars(m)).toBe(3);
  });
});

describe('progress counts and Continue Learning', () => {
  const ids = ['a', 'b', 'c', 'd'];
  it('counts unique lesson ids only, ignoring unknown ones', () => {
    expect(progressOf([...ids, 'a'], (id) => id === 'a' || id === 'zzz')).toEqual({ done: 1, total: 4, percent: 25 });
    expect(progressOf([], () => true)).toEqual({ done: 0, total: 0, percent: 0 });
  });

  it('picks start, resume, next and all-done correctly', () => {
    const none = () => false;
    expect(continueTarget(ids, none)).toEqual({ kind: 'start', lessonId: 'a' });
    expect(continueTarget(ids, none, 'c')).toEqual({ kind: 'resume', lessonId: 'c' });
    expect(continueTarget(ids, (id) => id === 'c', 'c')).toEqual({ kind: 'next', lessonId: 'd' });
    expect(continueTarget(ids, (id) => id !== 'a', 'd')).toEqual({ kind: 'next', lessonId: 'a' });
    expect(continueTarget(ids, () => true, 'b')).toEqual({ kind: 'all-done' });
    expect(continueTarget(ids, none, 'not-in-list')).toEqual({ kind: 'start', lessonId: 'a' });
    expect(continueTarget([], none)).toEqual({ kind: 'empty' });
  });
});

describe('lesson tags', () => {
  it('every lesson has facts and belongs to a module', () => {
    const idx = moduleIndex();
    for (const l of ALL_LESSONS) {
      const f = factsFor(l.id)!;
      expect(f).toEqual(lessonFacts(l));
      expect(idx[f.moduleKey]).toContain(l.id);
    }
    // Every mandatory "first" badge is reachable from at least one lesson.
    expect(ALL_LESSONS.some((l) => lessonFacts(l).loop)).toBe(true);
    expect(ALL_LESSONS.some((l) => lessonFacts(l).game)).toBe(true);
    expect(ALL_LESSONS.some((l) => lessonFacts(l).hasWorkspace)).toBe(true);
  });
});
