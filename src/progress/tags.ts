/**
 * Facts about each lesson that the reward rules need, derived from the
 * curriculum data (no lesson is tagged by hand):
 *  - loop: the lesson teaches loops (title, concepts, key words or activity label)
 *  - game: the lesson builds a game
 *  - hasWorkspace: the lesson has a Scratch, Python Lab or Web Lab workspace
 */
import { ALL_LESSONS, COURSES } from '../courses';
import type { Lesson } from '../courses/types';
import type { LessonFacts, ModuleIndex } from './model';

const LOOP_RE = /\b(loops?|repeat(s|ing)?|forever|for loops?|while loops?|iteration)\b/i;
const GAME_RE = /\bgames?\b/i;

export const moduleKey = (l: Pick<Lesson, 'course' | 'moduleSlug'>) => `${l.course}/${l.moduleSlug}`;

export function lessonFacts(l: Lesson): LessonFacts {
  const words = [l.title, l.concepts ?? '', l.activityLabel, ...l.vocab.map((v) => v.term)].join(' \n ');
  return {
    id: l.id,
    moduleKey: moduleKey(l),
    loop: LOOP_RE.test(words),
    game: GAME_RE.test(`${l.title} ${l.activityLabel}`),
    hasWorkspace: !!l.environment && l.environment.kind !== 'colab',
  };
}

let cachedFacts: Map<string, LessonFacts> | null = null;
export function factsFor(lessonId: string): LessonFacts | undefined {
  if (!cachedFacts) cachedFacts = new Map(ALL_LESSONS.map((l) => [l.id, lessonFacts(l)]));
  return cachedFacts.get(lessonId);
}

let cachedModules: ModuleIndex | null = null;
export function moduleIndex(): ModuleIndex {
  if (!cachedModules) {
    cachedModules = {};
    for (const c of COURSES) for (const m of c.modules) cachedModules[`${c.id}/${m.slug}`] = m.lessons.map((l) => l.id);
  }
  return cachedModules;
}
