import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ActivityRenderer } from '../activities/ActivityRenderer';
import type { ActivityStatus } from '../activities/types';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { coursePath, getCourse, getLesson, getNeighbours, lessonPath, modulePath } from '../courses';
import type { Lesson } from '../courses/types';
import { lessonState, useLessonProgress } from '../hooks/useProgress';
import { useTitle } from '../hooks/useTitle';
import { PLATFORM_LABEL } from '../lessons/labels';
import { ColabPanel } from '../python/ColabPanel';
import { PythonLessonPanel } from '../python/PythonLessonPanel';
import { ScratchPanel } from '../scratch/ScratchPanel';
import { SessionPlan } from '../lessons/SessionPlan';
import { AdvancedSessionPlan } from '../lessons/AdvancedSessionPlan';
import { WebLabPanel } from '../weblab/WebLabPanel';
import { NotFoundPage } from './NotFoundPage';

function Section({ id, icon, title, children, className = '' }: { id: string; icon: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`lesson-section ${className}`} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>
        <span aria-hidden="true">{icon}</span> {title}
      </h2>
      {children}
    </section>
  );
}

function Environment({ lesson, onUsed }: { lesson: Lesson; onUsed: () => void }) {
  const [open, setOpen] = useState(false);
  const env = lesson.environment;
  if (!env) return null;
  if (env.kind === 'colab') return <ColabPanel env={env} onUsed={onUsed} />;
  if (env.kind === 'python') return <PythonLessonPanel lesson={lesson} env={env} onUsed={onUsed} />;
  if (env.kind === 'web') return <WebLabPanel lesson={lesson} env={env} onUsed={onUsed} />;
  return (
    <>
      {env.starterNote && (
        <p>
          <strong>Starter project:</strong> {env.starterNote}
        </p>
      )}
      <ol className="steps">
        {env.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p className="expected">
        <strong>What you should see:</strong> {env.expected}
      </p>
      {(env.usesPen || env.usesMusic) && (
        <p className="hint">
          This project uses the {[env.usesPen && 'Pen', env.usesMusic && 'Music'].filter(Boolean).join(' and ')} extension{env.usesPen && env.usesMusic ? 's' : ''}. It is already added in the starter; in a new project, add it with the blue “Add Extension” button (bottom left).
        </p>
      )}
      {open ? (
        <ScratchPanel lessonId={lesson.id} lessonName={`${getCourse(lesson.course)?.name ?? 'GIAST'} Week ${lesson.week} ${lesson.title}`} starter={env.starter} onUsed={onUsed} />
      ) : (
        <button type="button" className="btn primary big" onClick={() => setOpen(true)}>
          🐱 Open the Scratch workspace
        </button>
      )}
    </>
  );
}

export function LessonPage() {
  const { courseId, moduleSlug, weekSlug } = useParams();
  const course = getCourse(courseId);
  const lesson = getLesson(courseId, moduleSlug, weekSlug);
  useTitle(lesson ? `Week ${lesson.week}: ${lesson.title}` : 'Not found');
  const [progress, setPart] = useLessonProgress(lesson?.id ?? 'none');
  const handsOn = useCallback((s: ActivityStatus) => setPart('hands-on', s), [setPart]);
  const challenge = useCallback((s: ActivityStatus) => setPart('challenge', s), [setPart]);
  const debug = useCallback((s: ActivityStatus) => setPart('debug', s), [setPart]);
  const check = useCallback((s: ActivityStatus) => setPart('check', s), [setPart]);
  const envUsed = useCallback(() => setPart('environment', 'in-progress'), [setPart]);
  if (!course || !lesson) return <NotFoundPage />;
  const mod = course.modules.find((m) => m.slug === lesson.moduleSlug)!;
  const { prev, next } = getNeighbours(lesson);
  const state = lessonState(progress);
  const key = (part: string) => `${lesson.id}/${part}`;
  const unit = course.unitLabel ?? 'Module';
  const session = lesson.session;
  const advanced = lesson.advanced;
  const month = session?.month ?? advanced?.month;
  const env = lesson.environment;
  const envName = !env ? '' : env.kind === 'colab' ? 'Notebook' : env.kind === 'python' ? 'Python Lab' : env.kind === 'web' ? 'Web Lab' : 'Scratch';
  const envTitle = !env ? '' : env.kind === 'colab' ? 'Python notebook (Google Colab)' : env.kind === 'python' ? 'Code it in Python Lab' : env.kind === 'web' ? 'Build it in Web Lab' : 'Build it in Scratch';
  const envIcon = !env ? '' : env.kind === 'scratch' ? '🐱' : env.kind === 'web' ? '🌐' : '🐍';

  return (
    <article className={`page lesson theme-${course.colour}`}>
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: course.name, to: coursePath(course.id) },
          { label: `${unit} ${mod.number}: ${mod.name}`, to: modulePath(mod) },
          { label: `Week ${lesson.week}` },
        ]}
      />
      <header className="lesson-head">
        <p className="kicker">
          {course.name} · {unit} {mod.number}{month ? ` · Month ${month}` : ''} · Week {lesson.week} of {course.durationWeeks} · {PLATFORM_LABEL[lesson.platform]}
        </p>
        <h1>{lesson.title}</h1>
        <p className="lesson-progress">
          {state === 'complete' ? '✅ You completed this lesson on this device.' : state === 'in-progress' ? '◐ In progress. Finish the activity, debugging and check to complete it.' : 'Complete the activity, the debugging task and the check to finish this lesson.'}
        </p>
      </header>

      <nav className="lesson-toc" aria-label="On this page">
        {(session || advanced) && <a href="#session">Session plan</a>} <a href="#hook">Hook</a> <a href="#learn">Learn</a> <a href="#guided">Demo</a> <a href="#hands-on">Activity</a>
        {env && <a href="#workspace">{envName}</a>} <a href="#challenge">Challenge</a> <a href="#debug">Debug</a> <a href="#check">Check</a>
      </nav>

      {(session || advanced) && lesson.adaptation && (
        <aside className="adaptation-note" role="note" aria-label="Browser adaptation">
          <strong>🌐 How CodeLab teaches this in the browser:</strong> {lesson.adaptation}
        </aside>
      )}

      {session && (
        <Section id="session" icon="🗓️" title="Class session plan (2 hours)">
          <SessionPlan lesson={lesson} session={session} />
        </Section>
      )}

      {advanced && (
        <Section id="session" icon="🗓️" title="Session plan (2 hours)">
          <AdvancedSessionPlan lesson={lesson} session={advanced} />
        </Section>
      )}

      <Section id="hook" icon="✨" title="Hook" className="hook">
        <p className="hook-text">{lesson.hook}</p>
      </Section>

      <Section id="objectives" icon="🎯" title="Today you will…">
        <ul>
          {lesson.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </Section>

      <Section id="learn" icon="💡" title="Learn it">
        {lesson.explain.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </Section>

      <Section id="vocabulary" icon="📖" title="Key words">
        <dl className="vocab">
          {lesson.vocab.map((v) => (
            <div key={v.term}>
              <dt>{v.term}</dt>
              <dd>{v.meaning}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="guided" icon="👀" title="Watch and follow (guided demo)">
        {lesson.guided.intro && <p>{lesson.guided.intro}</p>}
        <ol className="steps">
          {lesson.guided.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </Section>

      <Section id="hands-on" icon="🧩" title="Hands-on activity">
        <p>{lesson.handsOn.intro}</p>
        <ActivityRenderer key={key('hands-on')} activity={lesson.handsOn.activity} storageKey={key('hands-on')} onStatusChange={handsOn} />
      </Section>

      {env && (
        <Section id="workspace" icon={envIcon} title={envTitle}>
          <Environment key={lesson.id} lesson={lesson} onUsed={envUsed} />
        </Section>
      )}

      <Section id="challenge" icon="🚀" title="Challenge">
        <p>{lesson.challenge.task}</p>
        {lesson.challenge.steps && (
          <ol className="steps">
            {lesson.challenge.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        )}
        <h3>Success criteria</h3>
        <ul className="criteria">
          {lesson.challenge.criteria.map((c) => (
            <li key={c}>☐ {c}</li>
          ))}
        </ul>
        {lesson.challenge.activity && <ActivityRenderer key={key('challenge')} activity={lesson.challenge.activity} storageKey={key('challenge')} onStatusChange={challenge} />}
      </Section>

      <Section id="debug" icon="🐞" title="Debugging task">
        <p>{lesson.debug.intro}</p>
        <ActivityRenderer key={key('debug')} activity={lesson.debug.activity} storageKey={key('debug')} onStatusChange={debug} />
      </Section>

      <Section id="check" icon="✅" title="Check your understanding">
        <ActivityRenderer key={key('check')} activity={lesson.check} storageKey={key('check')} onStatusChange={check} />
      </Section>

      {lesson.extension && (
        <Section id="extension" icon="🌟" title="Extension (extra challenge)">
          <p>{lesson.extension}</p>
        </Section>
      )}

      <Section id="expected" icon="🏁" title="What you will have made">
        <p>{lesson.expected}</p>
        {lesson.nextWeek && (
          <p className="next-week">
            <strong>Coming next:</strong> {lesson.nextWeek}
          </p>
        )}
      </Section>

      {(lesson.helperTip?.misconception || lesson.helperTip?.coaching || lesson.approvedChange || advanced || (lesson.adaptation && !session && !advanced)) && (
        <details className="grown-ups">
          <summary>For teachers and parents</summary>
          {lesson.helperTip?.misconception && (
            <p>
              <strong>Common misconception:</strong> {lesson.helperTip.misconception}
            </p>
          )}
          {lesson.helperTip?.coaching && (
            <p>
              <strong>Coaching tip:</strong> {lesson.helperTip.coaching}
            </p>
          )}
          {lesson.approvedChange && (
            <p>
              <strong>Curriculum change:</strong> {lesson.approvedChange}
            </p>
          )}
          {lesson.adaptation && !session && !advanced && (
            <p>
              <strong>How GIAST CodeLab delivers this lesson:</strong> {lesson.adaptation}
            </p>
          )}
          <p className="small">
            Source: {lesson.source.pdf}, page {lesson.source.page} (“{lesson.source.pdfTitle}”).
          </p>
        </details>
      )}

      <nav className="pager lesson-pager" aria-label="Lesson navigation">
        {prev ? (
          <Link to={lessonPath(prev)} rel="prev">
            ← Week {prev.week}: {prev.title}
          </Link>
        ) : (
          <span />
        )}
        <Link to={modulePath(mod)}>Back to {unit} {mod.number}</Link>
        {next ? (
          <Link to={lessonPath(next)} rel="next">
            Week {next.week}: {next.title} →
          </Link>
        ) : (
          <Link to={coursePath(course.id)}>Back to {course.name} →</Link>
        )}
      </nav>
    </article>
  );
}
