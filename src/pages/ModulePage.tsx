import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { StatusBadge } from '../components/StatusBadge';
import { coursePath, getCourse, getModule, lessonPath } from '../courses';
import { useProgressSummary } from '../hooks/useProgress';
import { ContinueButton, moduleStatus, ProgressBar } from '../progress/CourseProgress';
import { useLearner } from '../progress/store';
import { useTitle } from '../hooks/useTitle';
import { PLATFORM_LABEL } from '../lessons/labels';
import { SESSION_TYPE_LABEL } from '../lessons/SessionPlan';
import { ADVANCED_SESSION_LABEL } from '../lessons/AdvancedSessionPlan';
import type { Lesson } from '../courses/types';
import { NotFoundPage } from './NotFoundPage';

export function ModulePage() {
  const { courseId, moduleSlug } = useParams();
  const course = getCourse(courseId);
  const mod = getModule(courseId, moduleSlug);
  useTitle(mod ? `${mod.name} · ${course?.name}` : 'Not found');
  const progress = useProgressSummary(mod ? mod.lessons.map((l) => l.id) : []);
  const { state } = useLearner();
  if (!course || !mod) return <NotFoundPage />;
  const idx = course.modules.findIndex((m) => m.slug === mod.slug);
  const prev = course.modules[idx - 1];
  const next = course.modules[idx + 1];
  const unit = course.unitLabel ?? 'Module';
  const groups: { title?: string; lessons: Lesson[] }[] = mod.months
    ? mod.months.map((mo) => ({ title: `Month ${mo.number}: ${mo.name}`, lessons: mod.lessons.filter((l) => l.week >= mo.weekStart && l.week <= mo.weekEnd) }))
    : [{ lessons: mod.lessons }];
  return (
    <div className={`page module theme-${course.colour}`}>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: course.name, to: coursePath(course.id) }, { label: `${unit} ${mod.number}: ${mod.name}` }]} />
      <header className="page-head">
        <p className="kicker">
          {course.name} · {unit} {mod.number} · Weeks {mod.weekStart}–{mod.weekEnd}
        </p>
        <h1>{mod.name}</h1>
        <p className="theme-line">“{mod.theme}”</p>
        <p className="lead">{mod.description}</p>
        {mod.pdfName && mod.pdfName !== mod.name && <p className="small">In the curriculum documents this {unit.toLowerCase()} is called “{mod.pdfName}”.</p>}
        <div className="course-progress">
          <ProgressBar ids={mod.lessons.map((l) => l.id)} label={`${unit} ${mod.number} progress`} state={state} />
          <p className={`module-status ${moduleStatus(mod, state)}`}>{moduleStatus(mod, state) === 'complete' ? `🏆 You finished this ${unit.toLowerCase()}!` : ''}</p>
          <ContinueButton course={course} ids={mod.lessons.map((l) => l.id)} />
        </div>
      </header>
      <div className="two-col">
        <section>
          <h2>{unit} goals</h2>
          <ul>
            {mod.goals.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </section>
        <section className="milestone">
          <h2>🏆 Milestone project</h2>
          <p>{mod.milestone}</p>
          {mod.approvedChange && <p className="note">Note: {mod.approvedChange}</p>}
        </section>
      </div>
      <section>
        <h2>Lessons</h2>
        {groups.map((g) => (
          <div key={g.title ?? 'all'} className="lesson-group">
            {g.title && <h3 className="month-title">{g.title}</h3>}
            <ol className="lesson-list">
              {g.lessons.map((l) => (
                <li key={l.id}>
                  <Link to={lessonPath(l)} className="lesson-link">
                    <span className="week">Week {l.week}</span>
                    <span className="title">{l.title}</span>
                    <span className="platform">{l.session ? SESSION_TYPE_LABEL[l.session.type] : l.advanced ? `${ADVANCED_SESSION_LABEL[l.advanced.type]} · ${PLATFORM_LABEL[l.platform]}` : PLATFORM_LABEL[l.platform]}</span>
                    <StatusBadge status={progress[l.id]} stars={state.stars[l.id]} />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>
      <nav className="pager" aria-label="Modules">
        {prev ? <Link to={`/courses/${course.id}/modules/${prev.slug}`}>← {unit} {prev.number}: {prev.name}</Link> : <span />}
        {next ? <Link to={`/courses/${course.id}/modules/${next.slug}`}>{unit} {next.number}: {next.name} →</Link> : <span />}
      </nav>
    </div>
  );
}
