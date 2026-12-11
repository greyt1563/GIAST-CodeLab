/**
 * Automated curriculum audit. Compares the extracted PDF week pages with the
 * lessons the app serves and (re)writes two documents:
 *   docs/CURRICULUM_MAPPING.md  every lesson: URL, PDF page, platform, activity types, approved change
 *   docs/CURRICULUM_AUDIT.md    the results of every automated check below
 * Run with: npm run audit:curriculum
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import lbSource from '../../content/source/logic-bloom.pdf-extract.json';
import yiSource from '../../content/source/young-innovators.pdf-extract.json';
import { ALL_LESSONS, COURSES, lessonPath } from '../../src/courses';
import type { SourceWeek } from '../../src/courses/types';
import { ACTIVITY_TYPE_NAMES } from '../../src/activities/ActivityRenderer';
import { PLATFORM_LABEL } from '../../src/lessons/labels';
import { lessonActivities, studentText } from './helpers';

const ROOT = join(__dirname, '../..');
const SRC: Record<string, SourceWeek[]> = {
  'logic-bloom': (lbSource as { weeks: SourceWeek[] }).weeks,
  'young-innovators': (yiSource as { weeks: SourceWeek[] }).weeks,
};
const esc = (s: unknown) => String(s ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();

it('writes the curriculum mapping and audit', () => {
  const checks: { name: string; pass: boolean; detail: string }[] = [];
  const add = (name: string, pass: boolean, detail: string) => checks.push({ name, pass, detail });

  // Foundation and Advanced have their own checks (foundation.test.ts, advanced.test.ts).
  for (const c of COURSES.filter((x) => x.id !== 'foundation' && x.id !== 'advanced')) {
    const src = SRC[c.id];
    const lessons = ALL_LESSONS.filter((l) => l.course === c.id);
    add(`${c.name}: every PDF week page has a lesson`, src.every((s) => lessons.some((l) => l.week === s.week)), `${src.length} PDF week pages, ${lessons.length} lessons`);
    add(`${c.name}: no lesson without a PDF week page`, lessons.every((l) => src.some((s) => s.week === l.week)), '');
    const pageMismatch = lessons.filter((l) => src.find((s) => s.week === l.week)?.sourcePage !== l.source.page);
    add(`${c.name}: lesson PDF page numbers match the extract`, pageMismatch.length === 0, pageMismatch.map((l) => l.id).join(', '));
    const retitled = lessons.filter((l) => l.title !== src.find((s) => s.week === l.week)?.title.replace(/\s+/g, ' ').trim());
    add(`${c.name}: titles kept from the PDF (changed only where an approved change requires it)`, retitled.every((l) => l.approvedChange), retitled.map((l) => `W${l.week} "${l.source.pdfTitle}" → "${l.title}"`).join('; ') || 'all titles identical');
    const objMismatch = lessons.filter((l) => !l.approvedChange && l.objectives.length !== (src.find((s) => s.week === l.week)?.objectives.length ?? -1));
    add(`${c.name}: objective count matches the PDF (lessons without an approved change)`, objMismatch.length === 0, objMismatch.map((l) => l.id).join(', '));
    const modulesOk = c.modules.every((m, i) => m.number === i + 1 && m.lessons.length === m.weekEnd - m.weekStart + 1);
    add(`${c.name}: modules numbered 1..${c.modules.length} with contiguous week ranges`, modulesOk, c.modules.map((m) => `M${m.number} W${m.weekStart}-${m.weekEnd}`).join(', '));
  }

  const lb = ALL_LESSONS.filter((l) => l.course === 'logic-bloom');
  const yi = ALL_LESSONS.filter((l) => l.course === 'young-innovators');
  const pdfJr = SRC['logic-bloom'].filter((s) => /scratch\s*jr/i.test(JSON.stringify(s))).map((s) => s.week);
  const appJr = lb.filter((l) => /scratch\s*jr/i.test(studentText(l))).map((l) => l.week);
  add('Logic Bloom: ScratchJr removed from student-facing lessons (Scratch 3.0 from Week 7)', appJr.length === 0, `PDF mentions ScratchJr in weeks ${pdfJr.join(', ')}; app student text mentions it in: ${appJr.join(', ') || 'none'}`);
  add('Logic Bloom Weeks 7-12 open the Scratch 3.0 editor', lb.filter((l) => l.week >= 7 && l.week <= 12).every((l) => l.environment?.kind === 'scratch'), '');
  const pdfPy = SRC['young-innovators'].filter((s) => s.week < 58 && /python/i.test(`${s.platform} ${s.handsOn} ${s.guided}`)).map((s) => s.week);
  const appPy = yi.filter((l) => l.week < 58 && (l.platform === 'python' || l.environment?.kind === 'colab' || l.environment?.kind === 'python')).map((l) => l.week);
  add('Young Innovators: no Python before Week 58', appPy.length === 0, `PDF uses Python before Week 58 in weeks ${pdfPy.join(', ')}; app: ${appPy.join(', ') || 'none'} (those weeks use Scratch Pen)`);
  const pyWeeks = yi.filter((l) => l.environment?.kind === 'python').map((l) => l.week);
  add('Young Innovators: Python (in-browser Python Lab) exactly in Weeks 58-63', pyWeeks.join(',') === '58,59,60,61,62,63', pyWeeks.join(', '));
  const lbPy = lb.filter((l) => l.platform === 'python' || l.environment?.kind === 'python' || l.environment?.kind === 'colab').map((l) => l.week);
  add('Logic Bloom: no Python lessons (Scratch 3.0 only)', lbPy.length === 0, lbPy.join(', ') || 'none');
  const phases: [number, number, string[]][] = [[7, 25, ['scratch']], [26, 34, ['scratch-pen', 'scratch']], [35, 43, ['simulation']], [44, 50, ['ai-literacy']], [51, 57, ['engineering']], [58, 63, ['python']], [64, 69, ['capstone-scratch']]];
  for (const [a, b, ps] of phases) {
    const bad = yi.filter((l) => l.week >= a && l.week <= b && !ps.includes(l.platform));
    add(`Young Innovators Weeks ${a}-${b}: ${ps.map((p) => PLATFORM_LABEL[p as keyof typeof PLATFORM_LABEL]).join(' / ')}`, bad.length === 0, bad.map((l) => `W${l.week}=${l.platform}`).join(', '));
  }
  const ext = yi.filter((l) => l.week >= 44 && l.week <= 50 && /https?:\/\//.test(JSON.stringify(l)));
  add('AI literacy weeks use only built-in, offline activities (no external AI links)', ext.length === 0, '');
  const scratchEra = ALL_LESSONS.filter((l) => l.course === 'logic-bloom' || l.course === 'young-innovators');
  const noSections = scratchEra.filter((l) => !(l.hook && l.objectives.length && l.explain.length && l.vocab.length && l.guided.steps.length && l.challenge.criteria.length && l.expected && l.extension));
  add('All 108 lessons have every required section', noSections.length === 0 && scratchEra.length === 108, noSections.map((l) => l.id).join(', '));
  const withChange = ALL_LESSONS.filter((l) => l.approvedChange);
  add('Approved changes are recorded on the affected lessons', withChange.length > 0, `${withChange.length} lessons carry an approved-change note`);

  // ---------- mapping ----------
  const rows = scratchEra.map((l) => {
    const types = [...new Set(lessonActivities(l).map(([, a]) => ACTIVITY_TYPE_NAMES[a.type]))];
    const env = l.environment?.kind === 'scratch' ? `Scratch editor${l.environment.usesPen ? ' + Pen' : ''}${l.environment.starter ? ` (starter ${l.environment.starter})` : ''}` : l.environment?.kind === 'colab' ? `Colab notebook ${l.environment.notebook}` : l.environment?.kind === 'python' ? `Python Lab (starter ${l.environment.file}${l.environment.notebook ? `; optional Colab notebook ${l.environment.notebook}` : ''})` : '';
    return `| ${l.course === 'logic-bloom' ? 'LB' : 'YI'} | ${l.week} | M${l.moduleNumber} ${esc(l.moduleName)} | ${esc(l.title)} | ${l.source.page} | ${PLATFORM_LABEL[l.platform]} | ${esc(types.join(', '))}${env ? `; ${esc(env)}` : ''} | ${l.approvedChange ? esc(l.approvedChange) : '—'} | \`${lessonPath(l)}\` |`;
  });
  const mapping = [
    '# Curriculum mapping',
    '',
    'Generated by `tests/curriculum/audit.test.ts` (`npm run audit:curriculum`). Do not edit by hand.',
    '',
    'LB = Logic Bloom (`Logic_Bloom_Curriculum_GIAST.pdf`), YI = Young Innovators (`Young_Innovators_Curriculum_GIAST.pdf`). "PDF page" is the 1-based page of that week in the PDF.',
    '',
    `Total: ${scratchEra.length} lessons (${lb.length} LB + ${yi.length} YI) in ${COURSES.filter((c) => c.id !== 'foundation').reduce((n, c) => n + c.modules.length, 0)} modules. The GIAST Foundation Program has its own mapping in docs/FOUNDATION_CURRICULUM_MAPPING.md.`,
    '',
    '| Course | Week | Module | Lesson | PDF page | Platform | Activity types and environment | Approved change | URL |',
    '|---|---|---|---|---|---|---|---|---|',
    ...rows,
    '',
  ].join('\n');
  writeFileSync(join(ROOT, 'docs/CURRICULUM_MAPPING.md'), mapping);
  // Lesson list for the browser tests (tests/e2e), so Playwright does not need to import app code.
  writeFileSync(
    join(ROOT, 'tests/e2e/lessons.json'),
    JSON.stringify(ALL_LESSONS.map((l) => ({ id: l.id, course: l.course, path: lessonPath(l), title: l.title, week: l.week, env: l.environment?.kind ?? null, starter: l.environment?.kind === 'scratch' ? l.environment.starter ?? null : null, pythonStarter: l.environment?.kind === 'python' ? l.environment.file : null, notebook: l.environment?.kind === 'colab' || l.environment?.kind === 'python' ? l.environment.notebook ?? null : null })), null, 1) + '\n',
  );

  const passed = checks.filter((c) => c.pass).length;
  const audit = [
    '# Curriculum audit (automated)',
    '',
    'Generated by `tests/curriculum/audit.test.ts` (`npm run audit:curriculum`). It reads the text extracted from both PDFs (`content/source/*.pdf-extract.json`, made by `scripts/parse_weeks.py`) and the lessons the app actually serves (`src/courses/index.ts`).',
    'Further checks (activity answers valid, grid puzzles solvable, starter and notebook files present) are in `tests/curriculum/curriculum.test.ts`.',
    '',
    `**Result: ${passed} of ${checks.length} checks passed.**`,
    '',
    '| Check | Result | Detail |',
    '|---|---|---|',
    ...checks.map((c) => `| ${esc(c.name)} | ${c.pass ? 'PASS' : '**FAIL**'} | ${esc(c.detail) || '—'} |`),
    '',
    '## What this audit cannot check',
    '',
    '- Whether the lesson wording is pedagogically right for the age group: that needs a GIAST teacher review.',
    '- PDF text was extracted automatically; layout quirks could drop a word. All 108 week pages were found with all labelled fields.',
    '',
  ].join('\n');
  writeFileSync(join(ROOT, 'docs/CURRICULUM_AUDIT.md'), audit);

  const failed = checks.filter((c) => !c.pass);
  expect(failed, JSON.stringify(failed, null, 1)).toEqual([]);
});
