import { Link } from 'react-router-dom';
import { COURSES, coursePath } from '../courses';
import { BrandLogo } from '../components/BrandLogo';
import { useTitle } from '../hooks/useTitle';

export function HomePage({ coursesOnly = false }: { coursesOnly?: boolean }) {
  useTitle(coursesOnly ? 'Courses' : '');
  return (
    <div className="page home">
      <section className="hero">
        {!coursesOnly && <BrandLogo height={96} className="hero-logo" />}
        {coursesOnly ? <h1>Courses</h1> : <h1>Welcome to GIAST CodeLab</h1>}
        <p className="lead">
          {coursesOnly
            ? `GIAST CodeLab has ${['no', 'one', 'two', 'three', 'four', 'five', 'six'][COURSES.length] ?? COURSES.length} courses. Choose yours to see its modules (or grades) and weekly lessons.`
            : 'Practise coding, logic and creative computing, week by week, with your GIAST course. No login needed: just pick your course and start.'}
        </p>
      </section>
      <div className="course-cards">
        {COURSES.map((c) => (
          <article key={c.id} className={`course-card theme-${c.colour}`}>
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
            <Link className="btn primary" to={coursePath(c.id)}>
              Open {c.name}
            </Link>
          </article>
        ))}
      </div>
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
