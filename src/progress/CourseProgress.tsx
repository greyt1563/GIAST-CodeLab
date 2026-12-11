/** Progress bars and Continue Learning links, counted from unique completed lesson ids. */
import { Link } from 'react-router-dom';
import { ALL_LESSONS, lessonPath } from '../courses';
import type { Course, Module } from '../courses/types';
import { continueTarget, progressOf, type LearnerState } from './model';
import { useLearner } from './store';

const BY_ID = new Map(ALL_LESSONS.map((l) => [l.id, l]));
export const courseLessonIds = (c: Course) => c.modules.flatMap((m) => m.lessons.map((l) => l.id));

export function ProgressBar({ ids, label, state }: { ids: string[]; label: string; state: LearnerState }) {
  const p = progressOf(ids, (id) => !!state.completions[id]);
  return (
    <div className="progress-bar" data-testid="progress-bar">
      <p className="progress-text">
        <strong>{p.done}</strong> of {p.total} lessons complete ({p.percent}%)
      </p>
      <progress max={p.total} value={p.done} aria-label={`${label}: ${p.done} of ${p.total} lessons complete`} />
    </div>
  );
}

export type ModuleStatus = 'not-started' | 'in-progress' | 'complete';
export function moduleStatus(m: Module, state: LearnerState): ModuleStatus {
  const p = progressOf(
    m.lessons.map((l) => l.id),
    (id) => !!state.completions[id],
  );
  return p.total && p.done === p.total ? 'complete' : p.done > 0 || m.lessons.some((l) => state.lastLesson[m.course]?.lessonId === l.id) ? 'in-progress' : 'not-started';
}

/**
 * The one primary action for a course: "Start Learning" when nothing has been
 * done yet, otherwise "Continue Learning" to the right lesson.
 */
export function ContinueButton({ course, ids, className = 'btn primary big' }: { course: Course; ids?: string[]; className?: string }) {
  const { state } = useLearner();
  const list = ids ?? courseLessonIds(course);
  const last = state.lastLesson[course.id]?.lessonId;
  const t = continueTarget(list, (id) => !!state.completions[id], last);
  if (t.kind === 'empty') return null;
  if (t.kind === 'all-done') {
    const first = BY_ID.get(list[0]);
    return first ? (
      <Link className={className} to={lessonPath(first)} data-testid="continue-learning">
        🏆 All done! Revisit Week {first.week}
      </Link>
    ) : null;
  }
  const l = BY_ID.get(t.lessonId);
  if (!l) return null;
  const label = t.kind === 'start' ? '▶ Start Learning' : '▶ Continue Learning';
  return (
    <Link className={className} to={lessonPath(l)} data-testid="continue-learning" aria-label={`${label}: Week ${l.week}, ${l.title}`}>
      {label}
      <span className="continue-sub">
        Week {l.week}: {l.title}
      </span>
    </Link>
  );
}

/** Home-page list of courses the learner has started, with a Continue button for each. */
export function ContinueLearningList({ courses }: { courses: Course[] }) {
  const { state, status } = useLearner();
  if (status === 'loading') return null;
  const started = courses
    .filter((c) => state.lastLesson[c.id] || courseLessonIds(c).some((id) => state.completions[id]))
    .sort((a, b) => (state.lastLesson[b.id]?.at ?? 0) - (state.lastLesson[a.id]?.at ?? 0));
  if (!started.length) return null;
  return (
    <section className="continue-list" aria-labelledby="continue-h">
      <h2 id="continue-h">Continue learning</h2>
      <ul>
        {started.map((c) => (
          <li key={c.id} className={`continue-card theme-${c.colour}`}>
            <h3>{c.name}</h3>
            <ProgressBar ids={courseLessonIds(c)} label={c.name} state={state} />
            <ContinueButton course={c} className="btn primary" />
          </li>
        ))}
      </ul>
    </section>
  );
}
