import { Link } from 'react-router-dom';
import { COURSES, coursePath } from '../courses';
import { useTitle } from '../hooks/useTitle';
import { ContinueButton, ContinueLearningList, courseLessonIds, ProgressBar } from '../progress/CourseProgress';
import { RewardSummary } from '../progress/RewardSummary';
import { useLearner } from '../progress/store';

export function HomePage({ coursesOnly = false }: { coursesOnly?: boolean }) {
  useTitle(coursesOnly ? 'Courses' : '');
  const { state } = useLearner();
  const anyProgress = Object.keys(state.completions).length > 0 || Object.keys(state.lastLesson).length > 0 || Object.keys(state.ledger).length > 0;
  return (
    <div className="page home">
      <section className="hero">
        {coursesOnly ? <h1>Courses</h1> : <h1>Learn to code, one week at a time</h1>}
        <p className="lead">
          {coursesOnly
            ? `GIAST CodeLab has ${['no', 'one', 'two', 'three', 'four', 'five', 'six'][COURSES.length] ?? COURSES.length} courses. Choose yours to see its modules (or grades) and weekly lessons.`
            : 'Practise coding, logic and creative computing with your GIAST course. No login needed: pick your age, then start your next lesson.'}
        </p>
        {!coursesOnly && (
          <nav className="age-picker" aria-label="Find your course by age">
            <span className="age-picker-label">How old are you?</span>
            <ul>
              {COURSES.map((c) => (
                <li key={c.id}>
                  <a href={`#course-${c.id}`} className={`age-chip theme-${c.colour}`}>
                    <strong>{c.age.replace(/^Ages? /, '')}</strong>
                    <span>{c.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </section>
      {!coursesOnly && anyProgress && (
        <>
          <ContinueLearningList courses={COURSES} />
          <RewardSummary />
        </>
      )}
      {!coursesOnly && <h2 className="cards-title">Choose your course</h2>}
      <div className="course-cards">
        {COURSES.map((c) => (
          <article key={c.id} id={`course-${c.id}`} className={`course-card theme-${c.colour}`}>
            <h2>
              <Link to={coursePath(c.id)}>{c.name}</Link>
            </h2>
            <p className="meta">
              {c.age} · {c.durationWeeks} weeks · {c.modules.length} {(c.unitLabel ?? 'Module').toLowerCase()}s
            </p>
            {c.facts && (
              <ul className="facts" aria-label={`${c.name} facts`}>
                {c.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
            <p className="tagline">“{c.tagline}”</p>
            <p>{c.description}</p>
            {c.pickThis && c.pickThis.length > 0 && (
              <div className="pick-this">
                <h3>Pick this if…</h3>
                <ul>
                  {c.pickThis.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            )}
            {c.difference && <p className="difference">{c.difference}</p>}
            {courseLessonIds(c).some((id) => state.completions[id]) && <ProgressBar ids={courseLessonIds(c)} label={c.name} state={state} />}
            <div className="card-actions">
              <ContinueButton course={c} className="btn primary" />
              <Link className="text-link" to={coursePath(c.id)}>
                See all {(c.unitLabel ?? 'Module').toLowerCase()}s and lessons
              </Link>
            </div>
          </article>
        ))}
      </div>
      {!coursesOnly && <h2 className="cards-title">Everything works in your browser</h2>}
      {!coursesOnly && <section className="info-strip">
        <div>
          <h3>🧩 Real coding</h3>
          <p>Build projects in the real Scratch 3.0 editor, right in the lesson.</p>
        </div>
        <div>
          <h3>🐍 Python Lab</h3>
          <p>
            Write and run real Python in your browser: input() questions, turtle drawing and Tkinter-style app windows. <Link to="/python-lab">Open Python Lab</Link>
          </p>
        </div>
        <div>
          <h3>🌐 Web Lab</h3>
          <p>
            Build web pages with HTML, CSS and JavaScript in a safe, offline preview, with a practice mock API. <Link to="/web-lab">Open Web Lab</Link>
          </p>
        </div>
        <div>
          <h3>💾 Saved on this device</h3>
          <p>Work saves automatically in this browser. Download your projects to keep them safe.</p>
        </div>
        <div>
          <h3>🔒 Private</h3>
          <p>No accounts, no tracking, no adverts. Nothing you make is uploaded.</p>
        </div>
      </section>}
    </div>
  );
}
