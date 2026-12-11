import type { Lesson } from '../../src/courses/types';
import type { Activity } from '../../src/activities/types';

export function lessonActivities(l: Lesson): [string, Activity][] {
  const list: [string, Activity][] = [['hands-on', l.handsOn.activity], ['debug', l.debug.activity], ['check', l.check]];
  if (l.challenge.activity) list.push(['challenge', l.challenge.activity]);
  return list;
}

/** All text a student reads on the lesson page, excluding the teacher notes (approvedChange, adaptation, source). */
export function studentText(l: Lesson): string {
  const { approvedChange: _a, adaptation: _b, source: _c, helperTip: _d, ...rest } = l;
  return JSON.stringify(rest);
}
