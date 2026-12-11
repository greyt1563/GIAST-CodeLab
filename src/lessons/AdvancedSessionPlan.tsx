/**
 * The 2-hour session plan of an Advanced Program week, shown as extracted from
 * "GIAST NextGen Coders Lab Advanced Program Age 13 -14.pdf" (plus CodeLab's
 * suggested 120-minute split, which the PDF does not give).
 * Class sessions: objective, why it matters, concepts, guided practice, live coding, assignment, outcome.
 * Project sessions: goal, plan, build, test & debug, improve, present, outcome.
 * Revision sessions: topics, practice problems, coding challenges, mock review, outcome.
 * Assessments: focus, theory review, practical test, live challenge, debugging task, rubric, outcome.
 */
import type { AdvancedSession, AdvancedSessionType, Lesson } from '../courses/types';

export const ADVANCED_SESSION_LABEL: Record<AdvancedSessionType, string> = {
  class: '📘 Class session',
  project: '🛠️ Project session',
  revision: '🔁 Revision session',
  assessment: '📝 Assessment',
};

function List({ title, items, ordered = false }: { title: string; items?: string[]; ordered?: boolean }) {
  if (!items?.length) return null;
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <div className="session-block">
      <h3>{title}</h3>
      <Tag>
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </Tag>
    </div>
  );
}

function Para({ title, text }: { title: string; text?: string }) {
  if (!text) return null;
  return (
    <div className="session-block">
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

export function AdvancedSessionPlan({ lesson, session: s }: { lesson: Lesson; session: AdvancedSession }) {
  const total = s.rubric?.reduce((n, r) => n + r.weight, 0) ?? 0;
  return (
    <div className="session-plan" data-session-type={s.type} data-testid="advanced-session-plan">
      <p className="session-meta">
        <span className={`badge session-${s.type}`}>{ADVANCED_SESSION_LABEL[s.type]}</span> <span>Month {s.month}: {s.monthName}</span> · <span>One 2-hour session</span>
      </p>

      {/* Class session */}
      <Para title="Objective" text={s.objective} />
      <Para title="Why it matters" text={s.whyItMatters} />
      <List title="Concepts" items={s.concepts} />
      <List title="Guided practice" items={s.guidedPractice} />
      {s.liveCoding && (
        <div className="session-block">
          <h3>Live coding (instructor demonstrates, students follow)</h3>
          <p>
            <strong>Problem:</strong> {s.liveCoding.problem}
          </p>
          <ol>
            {s.liveCoding.steps.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
          <p>
            <strong>Expected output:</strong> {s.liveCoding.expectedOutput}
          </p>
        </div>
      )}
      <Para title="Assignment" text={s.assignment} />

      {/* Project session */}
      <Para title="Project goal" text={s.projectGoal} />
      <List title="Plan" items={s.plan} />
      <List title="Build" items={s.build} ordered />
      <List title="Test & debug" items={s.testDebug} />
      <Para title="Improve" text={s.improve} />
      <Para title="Present" text={s.present} />

      {/* Revision session */}
      <List title="Revision topics" items={s.revisionTopics} />
      <List title="Practice problems" items={s.practiceProblems} />
      <List title="Coding challenges" items={s.codingChallenges} />
      <List title="Mock review / Q&A" items={s.mockReview} />

      {/* Assessment */}
      <Para title="Assessment focus" text={s.assessmentFocus} />
      <List title="Theory review" items={s.theoryReview} />
      <Para title="Practical coding test" text={s.practicalTest} />
      <Para title="Live coding challenge" text={s.liveChallenge} />
      <Para title="Debugging task" text={s.debuggingTask} />
      {s.rubric && s.rubric.length > 0 && (
        <div className="session-block">
          <h3>Evaluation rubric</h3>
          <table className="rubric-table">
            <thead>
              <tr>
                <th scope="col">Criterion</th>
                <th scope="col">Weight</th>
              </tr>
            </thead>
            <tbody>
              {s.rubric.map((r) => (
                <tr key={r.criterion}>
                  <td>{r.criterion}</td>
                  <td>{r.weight}%</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Total</th>
                <th scope="row">{total}%</th>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <Para title={s.type === 'project' ? 'Outcome' : 'Learning outcome'} text={s.learningOutcome} />

      <details className="session-block time-plan">
        <summary>Suggested 120-minute plan</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Part</th>
              <th scope="col">Minutes</th>
            </tr>
          </thead>
          <tbody>
            {s.timePlan.map((p) => (
              <tr key={p.part}>
                <td>{p.part}</td>
                <td>{p.minutes}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">Total</th>
              <th scope="row">{s.timePlan.reduce((n, p) => n + p.minutes, 0)}</th>
            </tr>
          </tbody>
        </table>
        <p className="small">The curriculum names the parts of each session but gives no minutes; this split is GIAST CodeLab’s suggestion and teachers may change it.</p>
      </details>
      <p className="small source-ref">
        Source: {lesson.source.pdf}, page {lesson.source.page} (“{lesson.source.pdfTitle}”).
      </p>
    </div>
  );
}
