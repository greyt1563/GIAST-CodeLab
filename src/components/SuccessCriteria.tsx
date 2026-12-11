import { useId } from 'react';
import { saveCriteria, useLearner } from '../progress/store';

/**
 * The challenge's success criteria as real checkboxes. Ticks are saved on this
 * device (learner record, "criteria") so the learner can come back to them.
 * They are a self-check: ticking them does not complete the lesson.
 */
export function SuccessCriteria({ lessonId, criteria }: { lessonId: string; criteria: string[] }) {
  const { state } = useLearner();
  const ticks = state.criteria[lessonId] ?? [];
  const base = useId();
  const toggle = (i: number, on: boolean) => {
    const next = on ? [...new Set([...ticks, i])] : ticks.filter((n) => n !== i);
    saveCriteria(lessonId, next);
  };
  const done = criteria.filter((_c, i) => ticks.includes(i)).length;
  return (
    <fieldset className="criteria-list">
      <legend>Success criteria: tick each one when your work does it</legend>
      <ul>
        {criteria.map((c, i) => {
          const id = `${base}-${i}`;
          return (
            <li key={c}>
              <input type="checkbox" id={id} checked={ticks.includes(i)} onChange={(e) => toggle(i, e.target.checked)} />
              <label htmlFor={id}>{c}</label>
            </li>
          );
        })}
      </ul>
      <p className="hint" aria-live="polite">
        {done === criteria.length ? '🎉 You ticked every success criterion. Great checking!' : `${done} of ${criteria.length} ticked. These are for checking your own work.`}
      </p>
    </fieldset>
  );
}
