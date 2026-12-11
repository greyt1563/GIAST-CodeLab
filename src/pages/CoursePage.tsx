import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { getCourse, modulePath } from '../courses';
import { useProgressSummary } from '../hooks/useProgress';
import { useTitle } from '../hooks/useTitle';
import { NotFoundPage } from './NotFoundPage';

export function CoursePage() {
  const { courseId } = useParams();
  const course = getCourse(courseId);
  useTitle(course?.name ?? 'Not found');
  const ids = course ? course.modules.flatMap((m) => m.lessons.map((l) => l.id)) : [];
  const progress = useProgressSummary(ids);
  if (!course) return <NotFoundPage />;
  const unit = course.unitLabel ?? 'Module';
  const done = ids.filter((id) => progress[id] === 'complete').length;
  return (
    <div className={`page course theme-${course.colour}`}>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: course.name }]} />
      <header className="page-head">
        <h1>{course.name}</h1>
        <p className="meta">
          {course.age} · {course.durationWeeks} weeks · {course.modules.length} {unit.toLowerCase()}s
        </p>
        {course.facts && (
          <ul className="facts" aria-label="Course facts">
            {course.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        )}
        <p className="lead">{course.description}</p>
        <p className="progress-line">
          Your progress on this device: <strong>{done}</strong> of {ids.length} lessons complete.
          <progress max={ids.length} value={done} aria-label="Course progress" />
        </p>
      </header>
      <section>
        <h2>What you will learn</h2>
        <ul className="outcomes">
          {course.outcomes.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2>{unit}s</h2>
        <ol className="module-list">
          {course.modules.map((m) => {
            const mDone = m.lessons.filter((l) => progress[l.id] === 'complete').length;
            return (
              <li key={m.slug} className="module-card">
                <h3>
                  <Link to={modulePath(m)}>
                    {unit} {m.number}: {m.name}
                  </Link>
                </h3>
                <p className="meta">
                  Weeks {m.weekStart}–{m.weekEnd} · {m.lessons.length} lessons · {mDone}/{m.lessons.length} done
                </p>
                <p className="theme-line">“{m.theme}”</p>
                <p>{m.description}</p>
                {m.months && (
                  <ul className="month-list">
                    {m.months.map((mo) => (
                      <li key={mo.number}>
                        Month {mo.number}: {mo.name} <span className="small">(Weeks {mo.weekStart}–{mo.weekEnd})</span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
