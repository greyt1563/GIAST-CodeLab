import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { NOTEBOOK_STARTER, PYTHON_LAB_EXAMPLES } from '../../content/python-lab-examples';
import { BrandLogo } from '../components/BrandLogo';
import { LoadingState } from '../components/LoadingState';
import { useTitle } from '../hooks/useTitle';

const PythonNotebook = lazy(() => import('../python/PythonNotebook'));

/** Router state used by lesson "Run This" buttons when the lesson has no Python Lab of its own. */
export interface PythonLabLocationState {
  example?: { code: string; title: string };
}

/**
 * Python playground, as a notebook of code cells. Order on the page: introduction →
 * examples → cells, each with its output → help. Lessons open their own Python Lab.
 */
export function PythonLabPage() {
  useTitle('Python Lab');
  const location = useLocation();
  const [request, setRequest] = useState<{ id: number; code: string; title: string } | null>(null);
  useEffect(() => {
    const ex = (location.state as PythonLabLocationState | null)?.example;
    if (ex && typeof ex.code === 'string') setRequest({ id: Date.now(), code: ex.code, title: ex.title || 'Example' });
  }, [location.state]);
  return (
    <article className="page python-lab theme-innovators">
      <header className="python-lab-head">
        <BrandLogo height={48} />
        <h1>
          <span aria-hidden="true">🐍</span> Python Lab
        </h1>
        <p>
          Write Python in a <strong>cell</strong>, press its green <strong>▶ Run</strong> button and see the result right under it. Then add another cell: it can use everything the cells before it made. Your code runs <strong>inside this browser</strong>: nothing is uploaded, and no account or install is needed.
        </p>
      </header>

      <section className="lab-examples" aria-labelledby="examples-h">
        <h2 id="examples-h">Examples to try</h2>
        <p className="hint">Pick one: it goes into a new cell below and runs straight away. Your own cells stay as they are.</p>
        <ul className="example-cards">
          {PYTHON_LAB_EXAMPLES.map((ex) => (
            <li key={ex.title}>
              <button type="button" className="example-card" onClick={() => setRequest({ id: Date.now(), code: ex.code, title: ex.title })} data-testid={`lab-example-${ex.title.toLowerCase().replace(/\W+/g, '-')}`}>
                <span className="example-icon" aria-hidden="true">
                  {ex.icon}
                </span>
                <span className="example-name">{ex.title}</span>
                <span className="example-desc">{ex.description}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <Suspense fallback={<LoadingState label="Loading Python Lab…" detail="The editor appears in a moment." minHeight={560} testId="py-loading" />}>
        <PythonNotebook slot="lab" name="Python Lab playground" starter={NOTEBOOK_STARTER} request={request} />
      </Suspense>

      <section className="lab-help" aria-labelledby="lab-help-h">
        <h2 id="lab-help-h">Help</h2>
        <ul>
          <li>
            Use <code>input()</code> to ask a question: the question appears under the cell with a box for your answer.
          </li>
          <li>
            <code>import turtle</code> draws pictures; <code>import tkinter</code> makes app windows.
          </li>
          <li>Cells stop after 5 seconds of running, so a loop that never ends cannot freeze the page.</li>
        </ul>
        <p className="hint">
          The <Link to="/courses/foundation">GIAST Foundation Program</Link> uses Python Lab from Week 3, and Young Innovators uses it in{' '}
          <Link to="/courses/young-innovators/modules/visual-python">Module 8, Weeks 58–63</Link>. Logic Bloom does not need Python. See{' '}
          <Link to="/about#python-lab">what Python Lab can and cannot do</Link>.
        </p>
      </section>
    </article>
  );
}
