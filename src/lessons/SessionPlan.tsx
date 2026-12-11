/**
 * The 2-hour class session plan of a Foundation Program week, shown exactly as
 * extracted from Foundation_Program_Presentation.pdf (plus CodeLab's suggested
 * 120-minute split, which the PDF does not give).
 */
import type { FoundationSession, Lesson, SessionType } from '../courses/types';

export const SESSION_TYPE_LABEL: Record<SessionType, string> = {
  standard: '📘 Standard lesson',
  project: '🛠️ Project session',
  revision: '🔁 Revision session',
  assessment: '📝 Assessment',
  showcase: '🎤 Showcase',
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

export function SessionPlan({ lesson, session }: { lesson: Lesson; session: FoundationSession }) {
  const s = session;
  return (
    <div className="session-plan" data-session-type={s.type}>
      <p className="session-meta">
        <span className={`badge session-${s.type}`}>{SESSION_TYPE_LABEL[s.type]}</span> <span>{s.monthName}</span> · <span>One 2-hour class</span>
      </p>
      <p>
        <strong>{s.introLabel}:</strong> {s.intro}
      </p>
      <List title="Concepts" items={s.concepts} />
      {s.liveCoding && (
        <div className="session-block">
          <h3>Live coding (instructor-led)</h3>
          <p>{s.liveCoding.problem}</p>
          {s.liveCoding.steps && s.liveCoding.steps.length > 1 && (
            <ol>
              {s.liveCoding.steps.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
          )}
          <p>
            <strong>Expected output:</strong> {s.liveCoding.expectedOutput}
          </p>
        </div>
      )}
      <List title="Guided practice" items={s.guidedPractice} />
      <List title="Build steps (plan + code)" items={s.buildSteps} ordered />
      <Para title="Test & debug" text={s.testDebug} />
      <Para title="Present & peer review" text={s.presentReview} />
      <List title="Revision topics" items={s.revisionTopics} />
      <List title="Theory review" items={s.theoryReview} />
      <List title="Practice problems" items={s.practiceProblems} />
      <List title="Coding challenges" items={s.codingChallenges} />
      <Para title="Practical coding test" text={s.practicalTest} />
      <Para title="Live coding challenge" text={s.liveChallenge} />
      <List title="Quiz questions" items={s.quizQuestions} />
      <Para title="Evaluation rubric" text={s.rubric} />
      <Para title={s.type === 'assessment' ? 'Review' : 'Mock review / Q&A'} text={s.mockReview} />
      <Para title="Assignment" text={s.assignment} />
      <Para title="Learning outcome" text={s.learningOutcome} />
      <Para title="Final submission" text={s.finalSubmission} />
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
        <p className="small">The presentation gives the session type but not minutes; this split is GIAST CodeLab’s suggestion and teachers may change it.</p>
      </details>
      <p className="small source-ref">
        Source: {lesson.source.pdf}, page {lesson.source.page} (“{lesson.source.pdfTitle}”).
      </p>
    </div>
  );
}
