import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, COURSES, getCourse, getLesson, getNeighbours, lessonPath } from '../../src/courses';
import type { Activity } from '../../src/activities/types';
import { ACTIVITY_REGISTRY } from '../../src/activities/ActivityRenderer';
import { runGrid, shortestPath } from '../../src/activities/grid';
import { lessonActivities, studentText } from './helpers';

const ROOT = join(__dirname, '../..');
const lb = getCourse('logic-bloom')!;
const yi = getCourse('young-innovators')!;
const lbLessons = ALL_LESSONS.filter((l) => l.course === 'logic-bloom');
const yiLessons = ALL_LESSONS.filter((l) => l.course === 'young-innovators');

describe('course structure', () => {
  it('has exactly four courses, 23 modules and 268 lessons (Logic Bloom, Young Innovators and Foundation unchanged)', () => {
    expect(COURSES.map((c) => c.id)).toEqual(['logic-bloom', 'young-innovators', 'foundation', 'advanced']);
    expect(lb.modules).toHaveLength(6);
    expect(yi.modules).toHaveLength(9);
    expect(lbLessons).toHaveLength(39);
    expect(yiLessons).toHaveLength(69);
    expect(ALL_LESSONS.filter((l) => l.course === 'foundation')).toHaveLength(64);
    expect(ALL_LESSONS.filter((l) => l.course === 'advanced')).toHaveLength(96);
    expect(COURSES.reduce((n, c) => n + c.modules.length, 0)).toBe(23);
    expect(ALL_LESSONS).toHaveLength(268);
  });

  it('numbers weeks 1..N with no gaps or duplicates', () => {
    expect(lbLessons.map((l) => l.week)).toEqual(Array.from({ length: 39 }, (_, i) => i + 1));
    expect(yiLessons.map((l) => l.week)).toEqual(Array.from({ length: 69 }, (_, i) => i + 1));
  });

  it('puts every lesson in the module whose week range contains it, with ranges that tile the course', () => {
    for (const c of COURSES) {
      let expectStart = 1;
      for (const m of c.modules) {
        expect(m.weekStart).toBe(expectStart);
        expect(m.lessons.map((l) => l.week)).toEqual(Array.from({ length: m.weekEnd - m.weekStart + 1 }, (_, i) => m.weekStart + i));
        expectStart = m.weekEnd + 1;
      }
      expect(expectStart - 1).toBe(c.durationWeeks);
    }
  });

  it('matches the module sizes from the curriculum PDFs', () => {
    expect(lb.modules.map((m) => m.lessons.length)).toEqual([6, 6, 7, 6, 6, 8]);
    expect(yi.modules.map((m) => m.lessons.length)).toEqual([6, 10, 9, 9, 9, 7, 7, 6, 6]);
  });

  it('builds unique ids and URLs in the required form', () => {
    expect(new Set(ALL_LESSONS.map((l) => l.id)).size).toBe(268);
    expect(new Set(ALL_LESSONS.map(lessonPath)).size).toBe(268);
    expect(lessonPath(lbLessons[0])).toBe('/courses/logic-bloom/modules/code-explorers/week-01');
    for (const l of ALL_LESSONS) expect(lessonPath(l)).toMatch(/^\/courses\/(logic-bloom|young-innovators|foundation|advanced)\/modules\/[a-z0-9-]+\/week-\d{2}$/);
  });

  it('resolves lessons and prev/next across module boundaries', () => {
    const w6 = getLesson('logic-bloom', 'code-explorers', 'week-06')!;
    expect(getNeighbours(w6).next?.slug).toBe('week-07');
    expect(getNeighbours(lbLessons[0]).prev).toBeUndefined();
    expect(getNeighbours(yiLessons[68]).next).toBeUndefined();
    expect(getLesson('logic-bloom', 'code-explorers', 'week-07')).toBeUndefined();
  });
});

describe('every lesson page has all required parts', () => {
  it.each(ALL_LESSONS.map((l) => [l.id, l] as const))('%s', (_id, l) => {
    expect(l.title.length).toBeGreaterThan(2);
    expect(l.hook.length).toBeGreaterThan(5);
    expect(l.objectives.length).toBeGreaterThan(0);
    expect(l.explain.length).toBeGreaterThan(0);
    expect(l.vocab.length).toBeGreaterThan(0);
    for (const v of l.vocab) expect(v.meaning.length).toBeGreaterThan(3);
    expect(l.guided.steps.length).toBeGreaterThan(0);
    expect(l.handsOn.activity).toBeTruthy();
    expect(l.challenge.task.length).toBeGreaterThan(5);
    expect(l.challenge.criteria.length).toBeGreaterThan(0);
    expect(l.debug.activity).toBeTruthy();
    expect(l.check).toBeTruthy();
    expect(l.expected.length).toBeGreaterThan(5);
    expect(l.extension?.length ?? 0).toBeGreaterThan(5);
    expect(l.source.page).toBeGreaterThan(0);
  });
});

describe('approved curriculum changes', () => {
  it('Logic Bloom uses Scratch 3.0 from Week 7 (no ScratchJr required in Weeks 7-12)', () => {
    for (const l of lbLessons.filter((x) => x.week >= 7 && x.week <= 12)) {
      expect(l.platform).toBe('scratch');
      expect(l.environment?.kind).toBe('scratch');
      expect(studentText(l)).not.toMatch(/scratch\s*jr/i);
    }
    expect(lb.modules[1].approvedChange).toMatch(/Scratch 3/);
  });

  const phase = (w: number) =>
    w <= 6 ? null : w <= 25 ? 'scratch' : w <= 34 ? 'scratch-pen' : w <= 43 ? 'simulation' : w <= 50 ? 'ai-literacy' : w <= 57 ? 'engineering' : w <= 63 ? 'python' : 'capstone-scratch';

  it('Young Innovators follows the approved platform sequence', () => {
    for (const l of yiLessons) {
      const p = phase(l.week);
      if (!p) continue;
      // Week 33 (sound and visual interaction) is Scratch without the Pen extension; still Scratch, still no Python.
      const ok = p === 'scratch-pen' ? ['scratch-pen', 'scratch'] : [p];
      expect(ok, `week ${l.week} is ${l.platform}`).toContain(l.platform);
    }
    const pen = yiLessons.filter((l) => l.week >= 26 && l.week <= 34);
    expect(pen.filter((l) => l.platform === 'scratch-pen').length).toBeGreaterThanOrEqual(8);
  });

  it('has no Python or Colab before Week 58 (Python Turtle weeks use Scratch Pen)', () => {
    for (const l of ALL_LESSONS) {
      // The Foundation (ages 10-12) and Advanced (ages 13-14) Programs are Python courses by design; this rule covers the two Scratch-era courses.
      if (l.course === 'foundation' || l.course === 'advanced') continue;
      const early = l.course === 'logic-bloom' || l.week < 58;
      if (!early) continue;
      expect(l.platform).not.toBe('python');
      expect(l.environment?.kind).not.toBe('colab');
      expect(l.environment?.kind).not.toBe('python');
      // Python may be *mentioned* as a future goal (Week 1 overview, Week 57 "next week"), never practised.
      const practice = JSON.stringify([l.guided, l.handsOn, l.environment, l.challenge, l.debug, l.check, l.extension, l.expected]);
      expect(practice, l.id).not.toMatch(/\bpython\b|\bcolab\b|import turtle|\.ipynb/i);
    }
    for (const w of [29, 30]) {
      const l = yiLessons[w - 1];
      expect(l.platform).toBe('scratch-pen');
      expect(l.environment?.kind === 'scratch' && l.environment.usesPen).toBe(true);
      expect(l.approvedChange).toBeTruthy();
    }
  });

  it('Weeks 58-63 each open Python Lab with their own starter, and keep a working notebook file', () => {
    const py = yiLessons.filter((l) => l.week >= 58 && l.week <= 63);
    expect(py).toHaveLength(6);
    const envs = py.map((l) => {
      if (l.environment?.kind !== 'python') throw new Error(`${l.id} is not a Python Lab lesson`);
      return l.environment;
    });
    expect(new Set(envs.map((e) => e.starter)).size).toBe(6);
    expect(new Set(envs.map((e) => e.file)).size).toBe(6);
    for (const e of envs) {
      expect(e.starter).toMatch(/^import turtle\b/m);
      expect(e.solution).toMatch(/^import turtle\b/m);
      expect(e.file).toMatch(/^yi-(5[89]|6[0-3])-[a-z-]+\.py$/);
    }
    const files = envs.map((e) => e.notebook ?? '');
    expect(new Set(files).size).toBe(6);
    for (const f of files) expect(existsSync(join(ROOT, 'public/notebooks', f))).toBe(true);
  });

  it('Logic Bloom has no Python lessons', () => {
    for (const l of lbLessons) {
      expect(l.platform).not.toBe('python');
      expect(l.environment?.kind).not.toBe('python');
    }
  });

  it('AI literacy weeks use no external AI service', () => {
    for (const l of yiLessons.filter((x) => x.week >= 44 && x.week <= 50)) {
      expect(JSON.stringify(l)).not.toMatch(/https?:\/\/(?!colab)/);
    }
  });
});

describe('starter projects', () => {
  it('every referenced starter .sb3 exists', () => {
    const starters = ALL_LESSONS.flatMap((l) => (l.environment?.kind === 'scratch' && l.environment.starter ? [l.environment.starter] : []));
    expect(starters.length).toBeGreaterThanOrEqual(40);
    for (const s of starters) expect(existsSync(join(ROOT, 'public/assets/starters', s)), s).toBe(true);
  });
});

function checkActivity(a: Activity, where: string) {
  expect(ACTIVITY_REGISTRY[a.type], `${where}: unknown type ${a.type}`).toBeTruthy();
  expect(a.title.length, where).toBeGreaterThan(1);
  expect(a.prompt.length, where).toBeGreaterThan(5);
  switch (a.type) {
    case 'multiple-choice':
    case 'simulation':
    case 'classifier':
      for (const q of a.questions) {
        expect(q.answer, `${where}: ${q.q}`).toBeGreaterThanOrEqual(0);
        expect(q.answer, `${where}: ${q.q}`).toBeLessThan(q.options.length);
        expect(new Set(q.options).size, `${where}: duplicate options`).toBe(q.options.length);
      }
      if (a.type === 'multiple-choice') expect(a.questions.length).toBeGreaterThan(0);
      break;
    case 'chart':
      for (const q of a.questions ?? []) expect(q.answer).toBeLessThan(q.options.length);
      expect(a.data.length).toBeGreaterThan(1);
      break;
    case 'ordering':
      expect(a.items.length, where).toBeGreaterThan(2);
      expect(new Set(a.items).size, `${where}: duplicate items`).toBe(a.items.length);
      break;
    case 'pattern':
      for (const r of a.rounds) {
        expect(r.options, where).toContain(r.answer);
        expect(r.sequence.filter((x) => x === null), where).toHaveLength(1);
      }
      break;
    case 'matching':
      expect(new Set(a.pairs.map((p) => p[0])).size, where).toBe(a.pairs.length);
      expect(new Set(a.pairs.map((p) => p[1])).size, where).toBe(a.pairs.length);
      break;
    case 'categorize':
      for (const it of a.items) expect(it.category, where).toBeLessThan(a.categories.length);
      break;
    case 'find-error':
      expect(a.errorLine, where).toBeLessThan(a.lines.length);
      expect(a.fixes.filter((f) => f.correct), where).toHaveLength(1);
      break;
    case 'fill-missing':
      expect(a.steps.filter((s) => s === null).length, where).toBe(a.answers.length);
      for (const ans of a.answers) expect(a.bank, where).toContain(ans);
      break;
    case 'logic-grid':
      expect([...a.solution].sort(), where).toEqual(a.cols.map((_, i) => i));
      expect(a.rows.length, where).toBe(a.cols.length);
      break;
    case 'grid-program': {
      const best = shortestPath(a.world, a.collectAll);
      expect(best, `${where}: unsolvable`).toBeGreaterThan(0);
      if (a.maxSteps) expect(best, `${where}: needs more than maxSteps`).toBeLessThanOrEqual(a.maxSteps);
      break;
    }
    case 'trace': {
      const r = runGrid(a.world, a.program, a.repeat ?? 1);
      expect(r.steps.length, where).toBeGreaterThan(0);
      break;
    }
    case 'true-false':
      expect(a.statements.length, where).toBeGreaterThan(0);
      break;
    case 'rule-builder':
      for (const it of a.items) {
        expect(a.labels, where).toContain(it.label);
        for (const f of a.features) expect(typeof it.features[f], `${where}: ${it.name}.${f}`).toBe('boolean');
      }
      expect(
        a.features.some((f) => a.items.every((it) => (it.features[f] ? it.label === a.labels[0] : it.label === a.labels[1])) || a.items.every((it) => (it.features[f] ? it.label === a.labels[1] : it.label === a.labels[0]))),
        `${where}: no single feature separates the labels`,
      ).toBe(true);
      break;
    case 'polygon':
      expect(a.targets.length, where).toBeGreaterThan(0);
      break;
    default:
      break;
  }
}

describe('activity data is valid and solvable', () => {
  it.each(ALL_LESSONS.map((l) => [l.id, l] as const))('%s', (id, l) => {
    for (const [part, a] of lessonActivities(l)) checkActivity(a, `${id} ${part}`);
  });
});
