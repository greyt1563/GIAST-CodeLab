/**
 * A lesson page, child view first:
 *   1. Learn  (hook, today you will…, explanation, key words, code examples)
 *   2. Try    (follow-along steps, the hands-on activity, fix the bug)
 *   3. Make   (what you are making, the coding workspace, the challenge)
 *   4. Quiz   (the lesson's check)
 *   5. Finish ("I Finished This Lesson", stars, what's next)
 * followed by a collapsed "For Teachers" section with the session plan,
 * timings, teaching notes and source references (nothing is removed).
 */
import { Icon } from '../components/Icon';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ActivityRenderer } from '../activities/ActivityRenderer';
import type { ActivityStatus } from '../activities/types';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CodeBlock } from '../components/CodeBlock';
import { SuccessCriteria } from '../components/SuccessCriteria';
import { coursePath, getCourse, getLesson, getNeighbours, lessonPath, modulePath } from '../courses';
import type { CodeExample, Lesson } from '../courses/types';
import { useLessonProgress } from '../hooks/useProgress';
import { useTitle } from '../hooks/useTitle';
import { childLesson } from '../lessons/childView';
import { PLATFORM_LABEL } from '../lessons/labels';
import { TeacherSection } from '../lessons/TeacherSection';
import { partsComplete, type LessonPart } from '../progress/model';
import { markLessonComplete, markPartComplete, rememberVisit, useLearner } from '../progress/store';
import { CompletionPanel } from '../progress/CompletionPanel';
import { ColabPanel } from '../python/ColabPanel';
import { PythonLessonPanel } from '../python/PythonLessonPanel';
import { ScratchPanel } from '../scratch/ScratchPanel';
import { WebLabPanel } from '../weblab/WebLabPanel';
import { NotFoundPage } from './NotFoundPage';

function Section({ id, step, icon, title, children, className = '' }: { id: string; step?: number; icon: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`lesson-section ${className}`} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>
        {step !== undefined && <span className="step-num">{step}</span>}
        <span aria-hidden="true">{icon}</span> {title}
      </h2>
      {children}
    </section>
  );
}

function Block({ id, title, children }: { id: string; title?: string; children: React.ReactNode }) {
  return (
    <div id={id} className="lesson-block">
      {title && <h3>{title}</h3>}
      {children}
    </div>
  );
}

type RunRequest = { id: number; code: string; title: string } | null;

function Environment({ lesson, onUsed, request }: { lesson: Lesson; onUsed: () => void; request: RunRequest }) {
  const [open, setOpen] = useState(false);
  const env = lesson.environment;
  if (!env) return null;
  if (env.kind === 'colab') return <ColabPanel env={env} onUsed={onUsed} />;
  if (env.kind === 'python') return <PythonLessonPanel lesson={lesson} env={env} onUsed={onUsed} request={request} />;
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
  const lessonId = lesson?.id ?? 'none';
  const { state: learner } = useLearner();
  const completed = !!learner.completions[lessonId];
  const onNewlyComplete = useCallback((part: string) => markPartComplete(lessonId, part as LessonPart), [lessonId]);
  const [progress, setPart] = useLessonProgress(lessonId, onNewlyComplete);
  const handsOn = useCallback((s: ActivityStatus) => setPart('hands-on', s), [setPart]);
  const challenge = useCallback((s: ActivityStatus) => setPart('challenge', s), [setPart]);
  const debug = useCallback((s: ActivityStatus) => setPart('debug', s), [setPart]);
  const check = useCallback((s: ActivityStatus) => setPart('check', s), [setPart]);
  const envUsed = useCallback(() => setPart('environment', 'in-progress'), [setPart]);
  const [request, setRequest] = useState<RunRequest>(null);
  const navigate = useNavigate();
  const counter = useRef(0);

  useEffect(() => {
    if (course && lesson) rememberVisit(course.id, lesson.id);
  }, [course, lesson]);

  // Automatic completion: all required parts finished (never just for opening the page).
  // For a completed lesson, later progress can still raise its stars.
  useEffect(() => {
    if (!lesson) return;
    if (completed) markLessonComplete(lesson.id, progress, 'manual');
    else if (partsComplete(progress)) markLessonComplete(lesson.id, progress, 'auto');
  }, [lesson, completed, progress]);

  if (!course || !lesson) return <NotFoundPage />;
  const c = childLesson(lesson);
  const mod = course.modules.find((m) => m.slug === lesson.moduleSlug)!;
  const { prev, next } = getNeighbours(lesson);
  const key = (part: string) => `${lesson.id}/${part}`;
  const unit = course.unitLabel ?? 'Module';
  const month = lesson.session?.month ?? lesson.advanced?.month;
  const env = lesson.environment;
  const envName = !env ? '' : env.kind === 'colab' ? 'Notebook' : env.kind === 'python' ? 'Python Lab' : env.kind === 'web' ? 'Web Lab' : 'Scratch';
  const envIcon = !env ? '' : env.kind === 'scratch' ? '🐱' : env.kind === 'web' ? '🌐' : '🐍';
  const hasPythonLab = env?.kind === 'python';
  const stars = learner.stars[lesson.id] ?? 0;
  const started = Object.keys(progress).length > 0;

  const runExample = (ex: CodeExample) => {
    if (ex.language !== 'python') return;
    if (hasPythonLab) {
      counter.current += 1;
      setRequest({ id: counter.current, code: ex.code, title: ex.title });
      document.getElementById('workspace')?.scrollIntoView?.({ block: 'start' });
    } else navigate('/python-lab', { state: { example: { code: ex.code, title: ex.title } } });
  };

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
        <div className="lesson-head-top">
          <p className="kicker">
            {course.name} · {unit} {mod.number}
            {month ? ` · Month ${month}` : ''} · Week {lesson.week} of {course.durationWeeks} · {PLATFORM_LABEL[lesson.platform]}
          </p>
          <a href="#teachers" className="head-teachers">
            <Icon name="teacher" size={18} /> For Teachers
          </a>
        </div>
        <h1>{lesson.title}</h1>
        <div className="week-meter" aria-hidden="true">
          <span style={{ width: `${Math.round((lesson.week / course.durationWeeks) * 100)}%` }} />
        </div>
        <p className="lesson-progress" data-testid="lesson-status">
          {completed ? (
            <>
              <span className="done-tick">✓ Completed</span> <span aria-label={`${stars} of 3 stars`}>{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</span> You can revisit this lesson any time.
            </>
          ) : started ? (
            '◐ In progress. Work through Learn, Try, Make and Quiz, then press “I Finished This Lesson”.'
          ) : (
            'Work through the steps: Learn, Try, Make, Quiz, then press “I Finished This Lesson” at the end.'
          )}
        </p>
      </header>

      <nav className="lesson-toc" aria-label="On this page">
        <a href="#learn">1 Learn</a>
        <a href="#try">2 Try</a>
        <a href="#make">3 Make</a>
        <a href="#check">4 Quiz</a>
        <a href="#finish">5 Finish</a>
        <a href="#teachers" className="toc-teachers">
          For Teachers
        </a>
      </nav>

      <Section id="learn" step={1} icon="💡" title="Learn">
        <div id="hook" className="hook-box">
          <p className="hook-text">{c.hook}</p>
        </div>
        <Block id="objectives" title="Today you will…">
          <ul>
            {c.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </Block>
        {c.explain.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {c.vocab.length > 0 && (
          <Block id="vocabulary" title="Key words">
            <dl className="vocab">
              {c.vocab.map((v) => (
                <div key={v.term}>
                  <dt>{v.term}</dt>
                  <dd>{v.meaning}</dd>
                </div>
              ))}
            </dl>
          </Block>
        )}
        {lesson.codeExamples && lesson.codeExamples.length > 0 && (
          <Block id="examples" title={lesson.codeExamples.length > 1 ? 'Code examples' : 'Code example'}>
            {lesson.codeExamples.map((ex) => (
              <CodeBlock
                key={ex.title}
                example={ex}
                onRun={ex.language === 'python' ? runExample : undefined}
                runHint={ex.language === 'python' ? (hasPythonLab ? 'Run This puts the code into the Python Lab further down this page and runs it.' : 'Run This opens the code in the Python Lab page and runs it.') : undefined}
              />
            ))}
          </Block>
        )}
      </Section>

      <Section id="try" step={2} icon="🧩" title="Try">
        {c.guided && (
          <Block id="guided" title="Follow along">
            {c.guided.intro && <p>{c.guided.intro}</p>}
            <ol className="steps">
              {c.guided.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </Block>
        )}
        <Block id="hands-on" title="Activity">
          <p>{lesson.handsOn.intro}</p>
          <ActivityRenderer key={key('hands-on')} activity={lesson.handsOn.activity} storageKey={key('hands-on')} onStatusChange={handsOn} />
        </Block>
        <Block id="debug" title="Fix the bug">
          <p>{c.debugIntro}</p>
          <ActivityRenderer key={key('debug')} activity={lesson.debug.activity} storageKey={key('debug')} onStatusChange={debug} />
        </Block>
      </Section>

      <Section id="make" step={3} icon="🛠️" title="Make">
        {c.expected && (
          <Block id="expected" title={c.expected.kind === 'made' ? 'What you are making' : 'What you will see'}>
            <p className="expected">{c.expected.text}</p>
          </Block>
        )}
        {env && (
          <div id="workspace" className="lesson-block workspace-block">
            <h3>
              <span aria-hidden="true">{envIcon}</span> {env.kind === 'scratch' ? 'Build it in Scratch' : `Code it in ${envName}`}
            </h3>
            {'expected' in env && env.expected && (!c.expected || c.expected.text !== env.expected) && (
              <p className="expected">
                <strong>What you should see:</strong> {env.expected}
              </p>
            )}
            <Environment key={lesson.id} lesson={lesson} onUsed={envUsed} request={request} />
          </div>
        )}
        <Block id="challenge" title="Challenge">
          <p>{c.challengeTask}</p>
          {c.challengeSteps && (
            <ol className="steps">
              {c.challengeSteps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          )}
          {c.criteria.length > 0 && <SuccessCriteria lessonId={lesson.id} criteria={c.criteria} />}
          {lesson.challenge.activity && <ActivityRenderer key={key('challenge')} activity={lesson.challenge.activity} storageKey={key('challenge')} onStatusChange={challenge} />}
        </Block>
        {c.extension && (
          <Block id="extension" title="Extra challenge">
            <p>{c.extension}</p>
          </Block>
        )}
      </Section>

      <Section id="check" step={4} icon="✅" title="Quiz">
        <ActivityRenderer key={key('check')} activity={lesson.check} storageKey={key('check')} onStatusChange={check} />
      </Section>

      <Section id="finish" step={5} icon="🏁" title="Finish">
        <CompletionPanel lesson={lesson} progress={progress} next={next} nextWeek={lesson.nextWeek} />
      </Section>

      <TeacherSection lesson={lesson} />

      <nav className="pager lesson-pager" aria-label="Lesson navigation">
        {prev ? (
          <Link to={lessonPath(prev)} rel="prev">
            ← Week {prev.week}: {prev.title}
          </Link>
        ) : (
          <span />
        )}
        <Link to={modulePath(mod)}>
          Back to {unit} {mod.number}
        </Link>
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
