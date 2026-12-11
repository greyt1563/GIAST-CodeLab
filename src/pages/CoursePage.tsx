import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { getCourse, modulePath } from '../courses';
import { useTitle } from '../hooks/useTitle';
import { ContinueButton, moduleStatus, ProgressBar } from '../progress/CourseProgress';
import { progressOf } from '../progress/model';
import { RewardSummary } from '../progress/RewardSummary';
import { useLearner } from '../progress/store';
import { NotFoundPage } from './NotFoundPage';

export function CoursePage() {
  const { courseId } = useParams();
  const course = getCourse(courseId);
  useTitle(course?.name ?? 'Not found');
  const ids = course ? course.modules.flatMap((m) => m.lessons.map((l) => l.id)) : [];
  const { state } = useLearner();
  if (!course) return <NotFoundPage />;
  const unit = course.unitLabel ?? 'Module';
  const done = (id: string) => !!state.completions[id];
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
        {course.pickThis && course.pickThis.length > 0 && (
          <div className="pick-this">
            <h2>Pick this course if…</h2>
            <ul>
              {course.pickThis.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            {course.difference && <p className="difference">{course.difference}</p>}
          </div>
        )}
        <div className="course-progress">
          <h2 className="small-h">Your progress on this device</h2>
          <ProgressBar ids={ids} label="Course progress" state={state} />
          <ContinueButton course={course} />
        </div>
      </header>
      {ids.some(done) && <RewardSummary compact />}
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
            const mp = progressOf(
              m.lessons.map((l) => l.id),
              done,
            );
            const st = moduleStatus(m, state);
            return (
              <li key={m.slug} className={`module-card ${st}`}>
                <h3>
                  <Link to={modulePath(m)}>
                    {unit} {m.number}: {m.name}
                  </Link>
                </h3>
                <p className="meta">
                  Weeks {m.weekStart}–{m.weekEnd} · {m.lessons.length} lessons
                </p>
                <p className={`module-status ${st}`}>
                  {st === 'complete' ? '🏆 Completed' : st === 'in-progress' ? '◐ In progress' : 'Not started'} · {mp.done} of {mp.total} lessons ({mp.percent}%)
                  <progress max={mp.total} value={mp.done} aria-label={`${unit} ${m.number} progress: ${mp.done} of ${mp.total} lessons`} />
                </p>
                {m.pdfName && m.pdfName !== m.name && <p className="small">Called “{m.pdfName}” in the curriculum documents.</p>}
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
