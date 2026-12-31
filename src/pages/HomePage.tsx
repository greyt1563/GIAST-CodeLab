import { Link } from 'react-router-dom';
import { COURSES, coursePath } from '../courses';
import { useTitle } from '../hooks/useTitle';
import { ContinueButton, ContinueLearningList, courseLessonIds, ProgressBar } from '../progress/CourseProgress';
import { RewardSummary } from '../progress/RewardSummary';
import { useLearner } from '../progress/store';
import { Icon } from '../components/Icon';

/** What each course mainly uses, shown on its card. */
const COURSE_TOOLS: Record<string, string> = {
  bloom: 'Scratch blocks',
  innovators: 'Scratch, then a Python taster',
  foundation: 'Typed Python',
  advanced: 'Python, web and apps',
};

const WEEK_STEPS: [string, string][] = [
  ['Learn', 'the new idea and its key words.'],
  ['Try', 'it out in a short activity.'],
  ['Make', 'your own project in Scratch, Python or Web Lab.'],
  ['Quiz', 'check what you remember.'],
  ['Finish', 'press “I Finished This Lesson” to earn stars.'],
];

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
              {c.age} · {c.durationWeeks} weeks · {COURSE_TOOLS[c.colour]}
            </p>
            <p>{c.description}</p>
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
      {!coursesOnly && (
        <section className="how-week" aria-labelledby="how-week-h">
          <h2 id="how-week-h" className="cards-title">How a week works</h2>
          <div className="how-week-body">
            <ol className="how-steps">
              {WEEK_STEPS.map(([name, text], i) => (
                <li key={name}>
                  <span className="how-num" aria-hidden="true">{i + 1}</span>
                  <span>
                    <strong>{name}</strong> {text}
                  </span>
                </li>
              ))}
            </ol>
            <figure className="product-shot">
              <img src={`${import.meta.env.BASE_URL}screens/lesson-preview.webp`} width={1200} height={750} decoding="async" alt="A Logic Bloom lesson in CodeLab, with the Learn, Try, Make, Quiz and Finish steps along the top." />
              <figcaption>A real Logic Bloom lesson: Week 2, Human Robot Challenge.</figcaption>
            </figure>
          </div>
        </section>
      )}
      {!coursesOnly && <h2 className="cards-title">Everything works in your browser</h2>}
      {!coursesOnly && <section className="info-strip">
        <div>
          <h3>
            <Icon name="puzzle" /> Scratch Lab
          </h3>
          <p>
            Build projects in the real Scratch 3.0 editor, in your lesson or on its own page. <Link to="/scratch-lab">Open Scratch Lab</Link>
          </p>
        </div>
        <div>
          <h3>
            <Icon name="code" /> Python Lab
          </h3>
          <p>
            Write and run real Python in your browser: input() questions, turtle drawing and Tkinter-style app windows. <Link to="/python-lab">Open Python Lab</Link>
          </p>
        </div>
        <div>
          <h3>
            <Icon name="globe" /> Web Lab
          </h3>
          <p>
            Build web pages with HTML, CSS and JavaScript in a safe, offline preview, with a practice mock API. <Link to="/web-lab">Open Web Lab</Link>
          </p>
        </div>
        <div>
          <h3>
            <Icon name="save" /> Saved on this device
          </h3>
          <p>Work saves automatically in this browser. Download your projects to keep them safe.</p>
        </div>
        <div>
          <h3>
            <Icon name="lock" /> Private
          </h3>
          <p>No accounts, no tracking, no adverts. Nothing you make is uploaded.</p>
        </div>
      </section>}
    </div>
  );
}
