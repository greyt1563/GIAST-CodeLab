/** The learner store with real (fake-indexeddb) storage: loading, migration, corruption, persistence. */
import { beforeEach, describe, expect, it } from 'vitest';
import { LEARNER_KEY } from '../../src/progress/model';
import { clock, ensureLoaded, flushLearner, getLearner, markLessonComplete, markPartComplete, mergeLearnerFromBackup, reloadLearner, reportProgramRun, resetLearnerForTests, saveCriteria } from '../../src/progress/store';
import { clearAll, kvGet, kvKeys, kvSet } from '../../src/storage/db';
import { emptyLearner } from '../../src/progress/model';

const L = 'logic-bloom/week-01';
const ALL = { 'hands-on': 'complete', debug: 'complete', check: 'complete' };

beforeEach(async () => {
  await clearAll();
  resetLearnerForTests();
  clock.now = () => Date.UTC(2026, 11, 11, 12);
  clock.today = () => '2026-12-11';
});

describe('learner store', () => {
  it('starts empty, saves a completion and reloads it', async () => {
    await ensureLoaded();
    expect(getLearner().status).toBe('ready');
    markLessonComplete(L, {}, 'manual');
    await flushLearner();
    resetLearnerForTests();
    await ensureLoaded();
    expect(getLearner().state.completions[L].how).toBe('manual');
    expect(getLearner().state.stars[L]).toBe(1);
  });

  it('migrates v1.3.0 progress once, keeping completed lessons', async () => {
    await kvSet(`progress/${L}`, ALL);
    await kvSet('progress/logic-bloom/week-02', { 'hands-on': 'complete' });
    await ensureLoaded();
    const s = getLearner().state;
    expect(s.completions[L].how).toBe('legacy');
    expect(s.completions['logic-bloom/week-02']).toBeUndefined();
    expect(s.migratedAt).toBeDefined();
    await flushLearner();
    expect(((await kvGet(LEARNER_KEY)) as { completions: object }).completions).toHaveProperty(L);
    // The old records are kept (nothing is deleted).
    expect(await kvGet(`progress/${L}`)).toEqual(ALL);
  });

  it('keeps a copy of an unreadable record instead of discarding it', async () => {
    await kvSet(LEARNER_KEY, { version: 42, junk: true });
    await kvSet(`progress/${L}`, ALL);
    await ensureLoaded();
    expect(getLearner().problem).toMatch(/could not be read/);
    expect(getLearner().state.completions[L]).toBeTruthy();
    const copies = (await kvKeys()).filter((k) => k.startsWith(`${LEARNER_KEY}:corrupt:`));
    expect(copies).toHaveLength(1);
    expect(await kvGet(copies[0])).toEqual({ version: 42, junk: true });
  });

  it('changes made while loading are not lost', async () => {
    await kvSet(LEARNER_KEY, { ...emptyLearner(), migratedAt: 1, completions: { 'logic-bloom/week-03': { at: 1, how: 'manual' } } });
    markPartComplete(L, 'check');
    await ensureLoaded();
    const s = getLearner().state;
    expect(s.completions['logic-bloom/week-03']).toBeTruthy();
    expect(s.ledger[`quiz:${L}`]).toBeTruthy();
  });

  it('records runs, criteria and merges backups', async () => {
    await ensureLoaded();
    reportProgramRun({ code: 'for i in range(2): print(i)', language: 'python' });
    saveCriteria(L, [2, 0]);
    const other = { ...emptyLearner(), completions: { [L]: { at: 5, how: 'manual' as const } }, stars: { [L]: 2 } };
    mergeLearnerFromBackup(other);
    const s = getLearner().state;
    expect(s.badges['first-program'] && s.badges['first-loop']).toBeTruthy();
    expect(s.criteria[L]).toEqual([0, 2]);
    expect(s.stars[L]).toBe(2);
  });

  it('reloads as empty after everything is deleted', async () => {
    await ensureLoaded();
    markLessonComplete(L, ALL, 'auto');
    await flushLearner();
    await clearAll();
    await reloadLearner();
    expect(Object.keys(getLearner().state.completions)).toHaveLength(0);
  });

  it('ignores unknown lesson ids for completion', async () => {
    await ensureLoaded();
    markLessonComplete('nope/week-99', ALL, 'auto');
    expect(getLearner().state.completions['nope/week-99']).toBeUndefined();
  });
});
