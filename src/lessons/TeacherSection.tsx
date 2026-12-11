/**
 * "For Teachers": everything aimed at adults, collapsed by default under the
 * child view. Nothing from the original lesson is dropped: the session plan,
 * the browser adaptation note, the original (curriculum) wording of every
 * section the child view rewrote, coaching notes, the optional Colab notebook
 * and the source reference all live here.
 */
import { getCourse } from '../courses';
import type { Lesson } from '../courses/types';
import { assetUrl } from '../utils/download';
import { AdvancedSessionPlan } from './AdvancedSessionPlan';
import { childLesson } from './childView';
import { SessionPlan } from './SessionPlan';

function List({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}

const same = (a: string[] | undefined, b: string[] | undefined) => JSON.stringify(a ?? []) === JSON.stringify(b ?? []);

export function TeacherSection({ lesson }: { lesson: Lesson }) {
  const c = childLesson(lesson);
  const session = lesson.session;
  const advanced = lesson.advanced;
  const env = lesson.environment;
  const notebook = env?.kind === 'python' ? env.notebook : env?.kind === 'colab' ? env.notebook : undefined;
  const mod = getCourse(lesson.course)?.modules.find((m) => m.slug === lesson.moduleSlug);

  const original: { label: string; node: React.ReactNode }[] = [];
  if (c.hook !== lesson.hook) original.push({ label: 'Hook', node: <p>{lesson.hook}</p> });
  if (!same(c.objectives, lesson.objectives)) original.push({ label: 'Objectives', node: <List items={lesson.objectives} /> });
  if (!same(c.explain, lesson.explain)) original.push({ label: 'Explanation', node: lesson.explain.map((p) => <p key={p}>{p}</p>) });
  if (!c.guided || c.guided.intro !== lesson.guided.intro || !same(c.guided.steps, lesson.guided.steps))
    original.push({
      label: 'Guided demo',
      node: (
        <>
          {lesson.guided.intro && <p>{lesson.guided.intro}</p>}
          <ol className="steps">
            {lesson.guided.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </>
      ),
    });
  if (c.challengeTask !== lesson.challenge.task || !same(c.challengeSteps, lesson.challenge.steps))
    original.push({
      label: 'Challenge',
      node: (
        <>
          <p>{lesson.challenge.task}</p>
          {lesson.challenge.steps && <List items={lesson.challenge.steps} />}
        </>
      ),
    });
  if (!same(c.criteria, lesson.challenge.criteria)) original.push({ label: 'Success criteria', node: <List items={lesson.challenge.criteria} /> });
  if (c.debugIntro !== lesson.debug.intro) original.push({ label: 'Debugging task', node: <p>{lesson.debug.intro}</p> });
  if (lesson.extension && c.extension !== lesson.extension) original.push({ label: 'Extension', node: <p>{lesson.extension}</p> });
  if (lesson.expected && c.expected?.text !== lesson.expected) original.push({ label: 'What you will have made', node: <p>{lesson.expected}</p> });

  return (
    <details id="teachers" className="teacher-section">
      <summary>
        <span aria-hidden="true">🧑‍🏫</span> For Teachers <span className="small">(session plan, timings, teaching notes and sources)</span>
      </summary>
      <div className="teacher-body">
        {lesson.adaptation && (
          <aside className="adaptation-note" role="note" aria-label="Browser adaptation">
            <strong>🌐 How CodeLab teaches this in the browser:</strong> {lesson.adaptation}
          </aside>
        )}
        {session && (
          <section id="session" aria-label="Class session plan">
            <h3>🗓️ Class session plan (2 hours)</h3>
            <SessionPlan lesson={lesson} session={session} />
          </section>
        )}
        {advanced && (
          <section id="session" aria-label="Session plan">
            <h3>🗓️ Session plan (2 hours)</h3>
            <AdvancedSessionPlan lesson={lesson} session={advanced} />
          </section>
        )}
        {(lesson.helperTip?.misconception || lesson.helperTip?.coaching || lesson.approvedChange) && (
          <section aria-label="Teaching notes">
            <h3>Teaching notes</h3>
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
          </section>
        )}
        {notebook && env?.kind === 'python' && (
          <section aria-label="Optional Google Colab notebook">
            <h3>Optional: Google Colab notebook</h3>
            <p>
              Learners use the built-in Python Lab, which needs no account. If your class prefers Google Colab, you can{' '}
              <a href={assetUrl(`notebooks/${notebook}`)} download={notebook}>
                download this week’s Colab notebook ({notebook})
              </a>
              . Colab is a separate Google service that needs a Google account; in Colab, a cell runs with Shift+Enter.
            </p>
          </section>
        )}
        {original.length > 0 && (
          <section aria-label="Original curriculum wording">
            <h3>Original curriculum wording</h3>
            <p className="small">The learner view rewords these parts for children. This is the wording from the curriculum document.</p>
            {original.map((o) => (
              <div key={o.label} className="original-block">
                <h4>{o.label}</h4>
                {o.node}
              </div>
            ))}
          </section>
        )}
        {lesson.nextWeek && (
          <p className="next-week">
            <strong>Coming next:</strong> {lesson.nextWeek}
          </p>
        )}
        <p className="small">
          Source: {lesson.source.pdf}, page {lesson.source.page} (“{lesson.source.pdfTitle}”).
          {mod?.pdfName && mod.pdfName !== mod.name ? ` In the curriculum documents this ${getCourse(lesson.course)?.unitLabel?.toLowerCase() ?? 'module'} is called “${mod.pdfName}”.` : ''}
        </p>
      </div>
    </details>
  );
}
