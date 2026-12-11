/**
 * GIAST Foundation Program integrity checks. Compares the lessons the app serves
 * with the text extracted from Foundation_Program_Presentation.pdf
 * (content/source/foundation.pdf-extract.json, made by scripts/extract_foundation.py)
 * and (re)writes docs/FOUNDATION_CURRICULUM_MAPPING.md.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import fpSource from '../../content/source/foundation.pdf-extract.json';
import { ACTIVITY_TYPE_NAMES } from '../../src/activities/ActivityRenderer';
import { ALL_LESSONS, getCourse, lessonPath, TIME_PLANS } from '../../src/courses';
import type { FoundationSourceWeek, SessionType } from '../../src/courses/types';
import { PLATFORM_LABEL } from '../../src/lessons/labels';
import { lessonActivities } from './helpers';

const ROOT = join(__dirname, '../..');
const SRC = (fpSource as unknown as { pages: number; speakerNotes: unknown; weeks: FoundationSourceWeek[] }).weeks;
const course = getCourse('foundation')!;
const lessons = ALL_LESSONS.filter((l) => l.course === 'foundation');
const esc = (s: unknown) => String(s ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();

describe('Foundation Program structure', () => {
  it('has 4 grades, 16 months and 64 weekly sessions', () => {
    expect(course.name).toMatch(/Foundation/);
    expect(course.durationWeeks).toBe(64);
    expect(course.modules.map((m) => m.slug)).toEqual(['grade-1-digital-explorer', 'grade-2-logic-builder', 'grade-3-python-beginner', 'grade-4-python-builder']);
    expect(course.modules.map((m) => [m.weekStart, m.weekEnd])).toEqual([[1, 16], [17, 32], [33, 48], [49, 64]]);
    const months = course.modules.flatMap((m) => m.months ?? []);
    expect(months.map((m) => m.number)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    for (const m of months) expect(m.weekEnd - m.weekStart).toBe(3);
    expect(lessons.map((l) => l.week)).toEqual(Array.from({ length: 64 }, (_, i) => i + 1));
  });

  it('matches every PDF week page: title, page, grade and month', () => {
    expect(SRC).toHaveLength(64);
    for (const s of SRC) {
      const l = lessons.find((x) => x.week === s.week)!;
      expect(l, `week ${s.week}`).toBeTruthy();
      expect(l.source.page).toBe(s.sourcePage);
      expect(l.source.pdfTitle).toBe(s.title);
      expect(l.moduleNumber).toBe(s.grade);
      expect(l.session?.month).toBe(s.month);
      expect(Math.ceil(s.week / 4)).toBe(s.month);
      expect(s.sourcePage).toBeGreaterThanOrEqual(9);
      expect(s.sourcePage).toBeLessThanOrEqual(75);
    }
    expect(new Set(SRC.map((s) => s.sourcePage)).size).toBe(64);
  });

  it('gives every session a type, a 120-minute plan and its PDF content', () => {
    const counts: Record<SessionType, number> = { standard: 0, project: 0, revision: 0, assessment: 0, showcase: 0 };
    for (const l of lessons) {
      const s = l.session!;
      expect(s, l.id).toBeTruthy();
      counts[s.type]++;
      expect(s.timePlan.reduce((n, p) => n + p.minutes, 0), l.id).toBe(120);
      expect(s.intro.length, l.id).toBeGreaterThan(20);
      expect(s.monthName).toMatch(/^Month \d+: /);
      if (s.type === 'standard') {
        expect(s.concepts?.length, l.id).toBeGreaterThan(2);
        expect(s.liveCoding?.expectedOutput, l.id).toBeTruthy();
        expect(s.guidedPractice?.length, l.id).toBeGreaterThan(0);
        expect(s.assignment, l.id).toBeTruthy();
      }
      if (s.type === 'project') expect(s.buildSteps?.length && s.testDebug && s.presentReview, l.id).toBeTruthy();
      if (s.type === 'revision' || s.type === 'showcase') expect(s.revisionTopics?.length && s.codingChallenges?.length, l.id).toBeTruthy();
      if (s.type !== 'assessment') expect(s.learningOutcome, l.id).toBeTruthy();
    }
    expect(counts.assessment).toBe(1);
    expect(counts.showcase).toBe(3);
    expect(lessons.find((l) => l.week === 27)!.session!.rubric).toMatch(/\/20/);
    for (const t of Object.keys(TIME_PLANS) as SessionType[]) expect(TIME_PLANS[t].reduce((n, p) => n + p.minutes, 0)).toBe(120);
  });

  it('exposes no speaker or instructor-only notes (the PDF has none)', () => {
    expect((fpSource as { speakerNotes: unknown }).speakerNotes).toBeNull();
    expect(JSON.stringify(lessons)).not.toMatch(/speaker notes|instructor only|teacher only/i);
  });

  it('labels every browser adaptation required by the brief', () => {
    const adapted = (w: number) => lessons.find((l) => l.week === w)!.adaptation ?? '';
    expect(adapted(5)).toMatch(/Colab/);
    expect(adapted(33)).toMatch(/VS Code/);
    expect(adapted(34)).toMatch(/pip/);
    expect(adapted(35)).toMatch(/simulat/i);
    for (const w of [49, 50, 51, 52, 53, 54, 56]) expect(adapted(w), `week ${w}`).toMatch(/CodeLab Browser GUI \(Tkinter-style compatibility\)/);
    expect(adapted(43)).toMatch(/fixed teaching values/);
    expect(adapted(47)).toMatch(/fixed teaching values/);
    expect(adapted(61)).toMatch(/simulat/i);
    for (const w of [62, 63]) expect(adapted(w)).toMatch(/not .*Pillow|does not install Pillow/i);
    expect(adapted(64)).toMatch(/never deletes/);
  });

  it('uses the required activity types in the right weeks', () => {
    const types = (w: number) => lessonActivities(lessons.find((l) => l.week === w)!).map(([, a]) => a.type);
    expect(types(2)).toContain('binary');
    expect(types(27)).toContain('rubric');
    expect(types(28)).toContain('escape-room');
    expect(types(35)).toContain('git-sim');
    expect(types(61)).toContain('connection-check');
    expect(types(62)).toContain('image-lab');
    expect(types(63)).toContain('image-lab');
    expect(types(64)).toContain('duplicate-finder');
    const gui = lessons.filter((l) => l.environment?.kind === 'python' && /import tkinter/.test(l.environment.starter)).map((l) => l.week);
    for (const w of [49, 50, 51, 52, 53, 54, 56]) expect(gui).toContain(w);
  });

  it('writes docs/FOUNDATION_CURRICULUM_MAPPING.md', () => {
    const rows = lessons.map((l) => {
      const s = l.session!;
      const types = [...new Set(lessonActivities(l).map(([, a]) => ACTIVITY_TYPE_NAMES[a.type]))];
      const env = l.environment?.kind === 'python' ? `Python Lab ${/import tkinter/.test(l.environment.starter) ? '+ CodeLab Browser GUI ' : ''}(${l.environment.file})` : '—';
      return `| ${l.week} | G${l.moduleNumber} · M${s.month} | ${esc(l.title)} | ${l.source.page} | ${s.type} | ${PLATFORM_LABEL[l.platform]} | ${esc(types.join(', '))} | ${esc(env)} | ${l.adaptation ? esc(l.adaptation.split(':')[0]) : '—'} | \`${lessonPath(l)}\` |`;
    });
    const md = [
      '# GIAST Foundation Program: curriculum mapping',
      '',
      'Generated by `tests/curriculum/foundation.test.ts`. Do not edit by hand.',
      '',
      'Source: `Foundation_Program_Presentation.pdf` (91 pages), extracted by `scripts/extract_foundation.py` into `content/source/foundation.pdf-extract.json`. "PDF page" is the 1-based page of that week. Grade introduction pages are 8, 25, 42 and 59.',
      '',
      `Total: ${lessons.length} weekly sessions in ${course.modules.length} grades and 16 months (4 sessions per month, one 2-hour class per week).`,
      '',
      '## Interpretations made by GIAST CodeLab',
      '',
      '- **Session types** come from the label on each PDF slide: "Objective" → standard, "Project Goal" → project, "Session Focus" → revision, "Assessment Focus" → assessment. Weeks 44, 48 and 60 (showcase, polishing and presentation sessions) are shown as **showcase**.',
      '- **120-minute time plans**: the PDF gives no minute-by-minute split. CodeLab shows a suggested split for each session type (always 120 minutes); teachers may adjust it.',
      '- **Month names** (e.g. "Month 1: How computers think") were written by CodeLab from the four session titles in each month. The PDF numbers months but does not name them.',
      '- **Speaker notes**: the PDF has none, so no instructor-only notes are shown.',
      '- **Student activities** (hooks, explanations, quizzes, find-the-bug, starters and solutions) are CodeLab-authored practice built on each session\'s PDF objective, concepts, live coding, guided practice and assignment, which are all shown unchanged on the lesson page.',
      '- **Browser adaptations** are labelled on the lessons that need them (Colab, VS Code, pip, Git/GitHub, Tkinter, internet checker, Pillow image tools, duplicate finder, fixed currency rates).',
      '',
      '| Week | Grade · Month | Session | PDF page | Type | Platform | Activities | Environment | Adaptation | URL |',
      '|---|---|---|---|---|---|---|---|---|---|',
      ...rows,
      '',
    ].join('\n');
    writeFileSync(join(ROOT, 'docs/FOUNDATION_CURRICULUM_MAPPING.md'), md);
    expect(rows).toHaveLength(64);
  });
});
