/** The default (child) lesson view must not contain teacher-only wording or Colab instructions. */
import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from '../../src/courses';
import { childLesson, childStrings, learnerVoice, TEACHER_LANGUAGE } from '../../src/lessons/childView';

describe('learnerVoice', () => {
  it('rewrites the curriculum third person into second person', () => {
    expect(learnerVoice('By the end: Students can classify components and describe their cycle.')).toBe('By the end, you can classify components and describe your cycle.');
    expect(learnerVoice('Learning outcome: Students understand loops.')).toBe('By the end, you understand loops.');
    expect(learnerVoice('20 — students see input, process and output.')).toBe('20 — you see input, process and output.');
    expect(learnerVoice('Live coding / build. Problem: Build a receipt.')).toBe('Build a receipt.');
    expect(learnerVoice('Store student records in a list.')).toBe('Store student records in a list.');
  });
});

describe('child view of every lesson', () => {
  it('has no teacher-only wording', () => {
    const hits: string[] = [];
    for (const l of ALL_LESSONS) for (const s of childStrings(childLesson(l))) if (TEACHER_LANGUAGE.test(s)) hits.push(`${l.id}: ${s}`);
    expect(hits).toEqual([]);
  });

  it('keeps the teacher material: every Foundation and Advanced lesson still has its session plan', () => {
    for (const l of ALL_LESSONS.filter((x) => x.course === 'foundation')) expect(l.session, l.id).toBeDefined();
    for (const l of ALL_LESSONS.filter((x) => x.course === 'advanced')) expect(l.advanced, l.id).toBeDefined();
  });

  it('Foundation Week 5 uses the built-in Python Lab only', () => {
    const l = ALL_LESSONS.find((x) => x.id === 'foundation/week-05')!;
    const text = childStrings(childLesson(l)).join('\n');
    expect(text).not.toMatch(/colab|shift\+enter|notebook|google account|sign in/i);
    expect(text).toMatch(/Python Lab/);
    expect(text).toMatch(/Run/);
    // The teacher section still has the PDF's Colab plan.
    expect((l.session?.liveCoding?.steps ?? []).join(' ')).toMatch(/colab/i);
  });

  it('Foundation Week 1 says what the child makes, not a calculation result', () => {
    const c = childLesson(ALL_LESSONS.find((x) => x.id === 'foundation/week-01')!);
    expect(c.expected?.kind).toBe('made');
    expect(c.expected?.text).not.toMatch(/^20\b/);
    expect(c.expected?.text).toMatch(/hardware/i);
  });
});
