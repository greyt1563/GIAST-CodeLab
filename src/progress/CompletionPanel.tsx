/**
 * The "Finish" step of a lesson: a summary of what the learner did, the
 * "I Finished This Lesson" button (which becomes "Completed ✓"), the stars and
 * points earned, the next achievement and a link to the next lesson.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { lessonPath } from '../courses';
import type { Lesson } from '../courses/types';
import type { LessonProgress } from '../hooks/useProgress';
import { BADGES, nextBadge, type LessonPart } from './model';
import { markLessonComplete, useLearner } from './store';

const PARTS: { part: LessonPart; label: string }[] = [
  { part: 'hands-on', label: 'Activity (Try)' },
  { part: 'debug', label: 'Fix the bug (Try)' },
  { part: 'check', label: 'Quiz' },
];

export function Stars({ n }: { n: number }) {
  return (
    <span className="stars" role="img" aria-label={`${n} of 3 stars`}>
      <span aria-hidden="true">
        {'★'.repeat(n)}
        <span className="star-empty">{'☆'.repeat(3 - n)}</span>
      </span>
    </span>
  );
}

export function CompletionPanel({ lesson, progress, next, nextWeek }: { lesson: Lesson; progress: LessonProgress; next?: Lesson; nextWeek?: string }) {
  const { state, status } = useLearner();
  const completion = state.completions[lesson.id];
  const stars = state.stars[lesson.id] ?? 0;
  const [justFinished, setJustFinished] = useState(false);
  const missing = PARTS.filter((p) => progress[p.part] !== 'complete');
  const points = Object.entries(state.ledger)
    .filter(([id]) => {
      const rest = id.slice(id.indexOf(':') + 1);
      return !id.startsWith('badge:') && !id.startsWith('module:') && (rest === lesson.id || rest.startsWith(`${lesson.id}/`));
    })
    .reduce((n, [, e]) => n + e.points, 0);
  const badgesHere = BADGES.filter((b) => state.badges[b.id]?.lessonId === lesson.id);
  const upcoming = nextBadge(state);

  const finish = () => {
    markLessonComplete(lesson.id, progress, 'manual');
    setJustFinished(true);
  };

  return (
    <div className="completion" data-testid="completion">
      <ul className="part-list" aria-label="What you have done in this lesson">
        {PARTS.map((p) => (
          <li key={p.part} className={progress[p.part] === 'complete' ? 'done' : ''}>
            <span aria-hidden="true">{progress[p.part] === 'complete' ? '✅' : '⬜'}</span> {p.label}
            <span className="sr-only">{progress[p.part] === 'complete' ? ': done' : ': not done yet'}</span>
          </li>
        ))}
      </ul>

      {completion ? (
        <>
          <button type="button" className="btn big done-btn" disabled aria-describedby="finish-why" data-testid="finish-button">
            Completed ✓
          </button>
          <p id="finish-why" className="completion-msg" role="status">
            {justFinished ? '🎉 Well done! ' : ''}You finished this lesson. <Stars n={stars} /> {points > 0 && <span className="points">+{points} points</span>}
          </p>
          {stars < 3 && <p className="hint">{stars < 2 ? 'Finish the Activity to earn a second star, and pass the Quiz for the third.' : 'Pass the Quiz to earn the third star.'}</p>}
        </>
      ) : (
        <>
          <button type="button" className="btn primary big" onClick={finish} disabled={status === 'loading'} data-testid="finish-button" aria-describedby="finish-why">
            🏁 I Finished This Lesson
          </button>
          <p id="finish-why" className="hint">
            {status === 'loading'
              ? 'Getting your progress ready…'
              : missing.length
                ? `Press the button when you have worked through the lesson. Still to do for more stars: ${missing.map((m) => m.label).join(', ')}.`
                : 'You finished every part. Press the button to collect your stars!'}
          </p>
        </>
      )}
      {status === 'unavailable' && <p className="hint warn">This browser is not letting CodeLab save, so your progress will be lost when you close the page.</p>}

      {badgesHere.length > 0 && (
        <p className="badges-earned">
          {badgesHere.map((b) => (
            <span key={b.id} className="badge-chip">
              <span aria-hidden="true">{b.icon}</span> {b.name}
            </span>
          ))}
        </p>
      )}
      {upcoming && (
        <p className="next-badge">
          <strong>Next achievement:</strong> <span aria-hidden="true">{upcoming.icon}</span> {upcoming.name}. {upcoming.how}
        </p>
      )}
      {nextWeek && (
        <p className="next-week">
          <strong>Coming next:</strong> {nextWeek}
        </p>
      )}
      {next && (
        <p>
          <Link className="btn" to={lessonPath(next)}>
            Next lesson: Week {next.week}, {next.title} →
          </Link>
        </p>
      )}
    </div>
  );
}
