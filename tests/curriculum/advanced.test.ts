/**
 * GIAST NextGen Coders Lab — Advanced Program (ages 13–14) integrity checks.
 * Compares the lessons the app serves with the text extracted from the curriculum PDF
 * (content/source/advanced.pdf-extract.json, made by scripts/extract_advanced.py) and
 * (re)writes docs/ADVANCED_PROGRAM_CURRICULUM_MAP.md.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import advSource from '../../content/source/advanced.pdf-extract.json';
import { ACTIVITY_TYPE_NAMES } from '../../src/activities/ActivityRenderer';
import { ADVANCED_TIME_PLANS, ALL_LESSONS, getCourse, getLesson, getNeighbours, lessonPath } from '../../src/courses';
import type { AdvancedSourceWeek, PythonEnvironment, WebEnvironment } from '../../src/courses/types';
import { PLATFORM_LABEL } from '../../src/lessons/labels';
import { lessonActivities } from './helpers';

const ROOT = join(__dirname, '../..');
const SRC = (advSource as unknown as { pages: number; weeks: AdvancedSourceWeek[] }).weeks;
const course = getCourse('advanced')!;
const lessons = ALL_LESSONS.filter((l) => l.course === 'advanced');
const esc = (s: unknown) => String(s ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
const web = lessons.filter((l) => l.environment?.kind === 'web');
const py = lessons.filter((l) => l.environment?.kind === 'python');

describe('Advanced Program structure', () => {
  it('has 4 modules, 24 months and 96 weekly sessions', () => {
    expect(course.name).toMatch(/Advanced Program/);
    expect(course.age).toMatch(/13.14/);
    expect(course.durationWeeks).toBe(96);
    expect(course.modules.map((m) => m.slug)).toEqual([
      'module-1-python-problem-solving',
      'module-2-web-interactive-systems',
      'module-3-apps-product-thinking',
      'module-4-ai-capstone-innovation',
    ]);
    expect(course.modules.map((m) => [m.weekStart, m.weekEnd])).toEqual([[1, 24], [25, 48], [49, 72], [73, 96]]);
    for (const m of course.modules) expect(m.lessons).toHaveLength(24);
    const months = course.modules.flatMap((m) => m.months ?? []);
    expect(months.map((m) => m.number)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    for (const m of months) expect(m.weekEnd - m.weekStart).toBe(3);
    expect(lessons.map((l) => l.week)).toEqual(Array.from({ length: 96 }, (_, i) => i + 1));
  });

  it('matches every PDF week page: title, page, module, month and session type', () => {
    expect(SRC).toHaveLength(96);
    for (const s of SRC) {
      const l = lessons.find((x) => x.week === s.week)!;
      expect(l, `week ${s.week}`).toBeTruthy();
      expect(l.source.page, `week ${s.week}`).toBe(s.sourcePage);
      expect(l.source.pdfTitle).toBe(s.title);
      expect(l.moduleNumber, `week ${s.week}`).toBe(s.module);
      expect(l.advanced?.type, `week ${s.week}`).toBe(s.type);
      expect(Math.ceil(s.week / 4), `week ${s.week} month`).toBe(s.month);
    }
    // Source pages increase with the week number and are unique.
    const pages = SRC.map((s) => s.sourcePage);
    expect(new Set(pages).size).toBe(96);
    expect([...pages].sort((a, b) => a - b)).toEqual(pages);
  });

  it('gives every session type its time plan and required parts', () => {
    for (const l of lessons) {
      const a = l.advanced!;
      const total = a.timePlan.reduce((n, p) => n + p.minutes, 0);
      expect(total, `week ${l.week}`).toBe(ADVANCED_TIME_PLANS[a.type].reduce((n, p) => n + p.minutes, 0));
      if (a.type === 'class') {
        expect(a.objective, `week ${l.week}`).toBeTruthy();
        expect(a.liveCoding?.steps.length, `week ${l.week}`).toBeGreaterThan(0);
        expect(a.assignment, `week ${l.week}`).toBeTruthy();
      }
      if (a.type === 'project') {
        expect(a.projectGoal, `week ${l.week}`).toBeTruthy();
        expect(a.plan?.length && a.build?.length && a.testDebug?.length, `week ${l.week}`).toBeTruthy();
        expect(a.improve && a.present, `week ${l.week}`).toBeTruthy();
      }
      if (a.type === 'assessment') {
        expect(a.rubric?.length, `week ${l.week}`).toBeGreaterThan(0);
        expect(a.rubric!.reduce((n, r) => n + r.weight, 0), `week ${l.week} rubric adds to 100`).toBe(100);
        // The rubric activity in the lesson mirrors the PDF rubric.
        const rub = lessonActivities(l).find(([, x]) => x.type === 'rubric')?.[1];
        expect(rub, `week ${l.week} rubric activity`).toBeTruthy();
        if (rub?.type === 'rubric') expect(rub.criteria.map((c) => [c.label, c.max])).toEqual(a.rubric!.map((r) => [r.criterion, r.weight]));
      }
      expect(a.learningOutcome, `week ${l.week}`).toBeTruthy();
    }
  });

  it('uses stable, unique ids and URLs', () => {
    expect(new Set(lessons.map((l) => l.id)).size).toBe(96);
    for (const l of lessons) {
      expect(l.id).toBe(`advanced/week-${String(l.week).padStart(2, '0')}`);
      expect(lessonPath(l)).toMatch(/^\/courses\/advanced\/modules\/module-[1-4]-[a-z-]+\/week-\d{2}$/);
    }
  });

  it('links prev/next across module boundaries and ends at Week 96', () => {
    expect(getNeighbours(lessons[0]).prev).toBeUndefined();
    expect(getNeighbours(lessons[95]).next).toBeUndefined();
    for (const [a, b] of [[24, 25], [48, 49], [72, 73]]) {
      const l = lessons[a - 1];
      expect(getNeighbours(l).next?.week).toBe(b);
      expect(getNeighbours(lessons[b - 1]).prev?.week).toBe(a);
      expect(getNeighbours(l).next?.moduleNumber).toBe(l.moduleNumber + 1);
    }
    expect(getLesson('advanced', 'module-1-python-problem-solving', 'week-25')).toBeUndefined();
    expect(getLesson('advanced', 'module-4-ai-capstone-innovation', 'week-96')?.title).toMatch(/Demo Day/);
  });

  it('follows Python → Web → Apps → AI with real practice environments', () => {
    const m = (n: number) => lessons.filter((l) => l.moduleNumber === n);
    expect(m(1).filter((l) => l.environment?.kind === 'python').length).toBeGreaterThanOrEqual(18);
    expect(m(2).filter((l) => l.environment?.kind === 'web').length).toBeGreaterThanOrEqual(18);
    expect(m(3).filter((l) => l.environment).length).toBeGreaterThanOrEqual(18);
    expect(m(4).filter((l) => l.environment?.kind === 'python').length).toBeGreaterThanOrEqual(15);
    expect(m(4).filter((l) => l.platform === 'capstone').map((l) => l.week)).toEqual([91, 92, 93, 94, 95, 96]);
    for (const w of [91, 92, 93, 94, 95, 96]) {
      expect(lessonActivities(lessons[w - 1]).some(([, a]) => a.type === 'capstone-planner'), `week ${w}`).toBe(true);
    }
    const all = new Set(lessons.flatMap((l) => lessonActivities(l).map(([, a]) => a.type)));
    for (const t of ['knn-lab', 'threshold-lab', 'line-fit', 'capstone-planner', 'rubric'] as const) expect(all.has(t), t).toBe(true);
    for (const l of lessons) expect(PLATFORM_LABEL[l.platform], `week ${l.week}`).toBeTruthy();
  });
});

describe('Advanced Program environments', () => {
  it('Web Lab projects have an index.html, unique slugs and no external resources', () => {
    expect(new Set(web.map((l) => (l.environment as WebEnvironment).slug)).size).toBe(web.length);
    for (const l of web) {
      const e = l.environment as WebEnvironment;
      expect(e.slug, `week ${l.week}`).toMatch(new RegExp(`^adv-${String(l.week).padStart(2, '0')}-[a-z0-9-]+$`));
      expect(e.files.map((f) => f.name), `week ${l.week}`).toContain('index.html');
      expect(e.solution.length, `week ${l.week}`).toBeGreaterThan(0);
      expect(JSON.stringify(e.solution), `week ${l.week} solution differs from starter`).not.toBe(JSON.stringify(e.files));
      for (const f of [...e.files, ...e.solution]) {
        const where = `week ${l.week} ${f.name}`;
        // Only the reserved example domain (the labelled mock API) may appear as a URL to load or call.
        // (Plain <a href> links to reference sites are fine: they load nothing into the page.)
        const urls = f.content.match(/\bsrc\s*=\s*["']https?:\/\/[^"']+|<link\b[^>]*href\s*=\s*["']https?:\/\/[^"']+|@import\s+(?:url\()?["']?https?:|fetch\(\s*["'`]https?:\/\/[^"'`]+/g) ?? [];
        expect(urls.filter((u) => !/api\.example\.com/.test(u)), where).toEqual([]);
        expect(f.content, where).not.toMatch(/\b(sk-live-|sk_live_|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,})/);
        // Comments may warn about eval (W38 does); code may not use it.
        expect(f.content.replace(/^\s*\/\/.*$/gm, ''), where).not.toMatch(/\beval\(|document\.write\(|new Function\(/);
        expect(f.content, where).not.toMatch(/google-analytics|googletagmanager|gtag\(|facebook\.net/);
      }
    }
  });

  it('Web Lab files are exactly the files on disk (what students download)', () => {
    for (const l of web) {
      const e = l.environment as WebEnvironment;
      for (const f of e.files) {
        const disk = readFileSync(join(ROOT, 'content/advanced/web', e.slug, 'starter', f.name), 'utf8').replace(/\r\n/g, '\n');
        expect(f.content.replace(/\r\n/g, '\n'), `week ${l.week} ${f.name}`).toBe(disk);
        expect(f.content.trim().length, `week ${l.week} ${f.name} is not empty`).toBeGreaterThan(0);
      }
    }
  });

  it('Python Lab programs use only the in-browser standard library', () => {
    for (const l of py) {
      const e = l.environment as PythonEnvironment;
      for (const code of [e.starter, e.solution]) {
        expect(code, `week ${l.week}`).not.toMatch(/^\s*(import|from)\s+(pandas|numpy|sklearn|flask|requests|matplotlib|joblib|urllib\.request|socket)\b/m);
      }
    }
  });

  it('Module 4 data is labelled as sample data and no hosted AI service is called', () => {
    for (const l of lessons.filter((x) => x.moduleNumber === 4)) {
      const text = JSON.stringify(l);
      expect(text, `week ${l.week}`).not.toMatch(/api\.openai\.com|generativelanguage\.googleapis|api\.anthropic\.com/);
      if (l.environment?.kind === 'python') {
        const e = l.environment;
        const usesData = /make_students|rows|data|messages|homes|applicants|responses/.test(e.solution);
        if (usesData) expect(`${e.solution}\n${l.adaptation ?? ''}`, `week ${l.week}`).toMatch(/SAMPLE|sample|invented/);
      }
    }
  });
});

it('writes docs/ADVANCED_PROGRAM_CURRICULUM_MAP.md', () => {
  const rows = lessons.map((l) => {
    const s = SRC.find((x) => x.week === l.week)!;
    const env = l.environment?.kind === 'web' ? `Web Lab \`${l.environment.slug}\`` : l.environment?.kind === 'python' ? `Python Lab \`${l.environment.file}\`` : '—';
    const acts = lessonActivities(l).map(([, a]) => ACTIVITY_TYPE_NAMES[a.type] ?? a.type).join(', ');
    return `| ${l.week} | ${s.month} | ${s.type} | ${s.sourcePage} | ${esc(l.title)} | ${PLATFORM_LABEL[l.platform]} | ${env} | ${esc(acts)} | \`${lessonPath(l)}\` |`;
  });
  const modules = course.modules.map((m) => {
    const months = (m.months ?? []).map((mo) => `Month ${mo.number} (W${mo.weekStart}–${mo.weekEnd}): ${mo.name}`).join('; ');
    return `- **Module ${m.number} · ${m.name}** — Weeks ${m.weekStart}–${m.weekEnd}. ${months}`;
  });
  const counts = (['class', 'project', 'revision', 'assessment'] as const).map((t) => `${t}: ${lessons.filter((l) => l.advanced?.type === t).length}`).join(', ');
  const md = [
    '# Advanced Program — curriculum map (all 96 weeks)',
    '',
    '_Generated by `tests/curriculum/advanced.test.ts` from `content/source/advanced.pdf-extract.json` (the PDF) and the lessons the app actually serves. Do not edit by hand._',
    '',
    `Source: \`GIAST NextGen Coders Lab Advanced Program Age 13 -14.pdf\` (${(advSource as { pages: number }).pages} pages). Ages 13–14, 24 months, 4 modules × 6 months, 96 weekly sessions. Session types — ${counts}.`,
    '',
    '## Modules and months',
    '',
    ...modules,
    '',
    '## Week by week',
    '',
    '| Week | Month | Type | PDF page | Title | Platform | Practice environment | Activities | URL |',
    '|---:|---:|---|---:|---|---|---|---|---|',
    ...rows,
    '',
    '## Ambiguities and how they were resolved',
    '',
    '- **Checkpoint numbering.** The PDF numbers its checkpoints 1, 3, 4 and 6 (Weeks 16, 36, 59, 84); there is no “Checkpoint 2” or “Checkpoint 5”. The app keeps the PDF numbering so lessons match the printed curriculum.',
    '- **Module assessments.** The PDF has module assessments at Weeks 24, 48 and 72, but none for Module 4: Week 96 is Demo Day. The app follows the PDF (Demo Day uses a checklist; Week 84 is the last rubric-scored checkpoint).',
    '- **Project count.** The PDF overview’s “17 project + 6 capstone” sessions match the week pages: 23 project-type weeks (Weeks 91–96 are the 6 capstone sessions). Revision labs (4) and assessments (7) are counted separately.',
    '- **Month names.** The specification’s module summaries use slightly different wording from the PDF month names; the app uses the PDF names.',
    '- **Desktop tools and services.** Where the PDF uses VS Code, Git/GitHub, GitHub Pages, live public APIs, Flask, Google Colab, pandas, matplotlib, scikit-learn or joblib, the lesson keeps the concept and runs it in the browser (Web Lab, labelled mock API / simulated server, Git simulator, plain-Python versions of the library steps). Each such lesson carries a “How CodeLab runs this” note; see docs/ADVANCED_PROGRAM_IMPLEMENTATION.md.',
    '',
  ].join('\n');
  writeFileSync(join(ROOT, 'docs/ADVANCED_PROGRAM_CURRICULUM_MAP.md'), md);
  expect(rows).toHaveLength(96);
});
