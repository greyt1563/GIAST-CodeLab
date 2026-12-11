import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { PLAYGROUND_STARTER } from '../../content/young-innovators/python-starters';
import { BrandLogo } from '../components/BrandLogo';
import { useTitle } from '../hooks/useTitle';

const PythonWorkspace = lazy(() => import('../python/PythonWorkspace'));

/** Python playground. Lessons open their own Python Lab (Young Innovators Weeks 58–63, Foundation Program). Logic Bloom stays Scratch-only. */
export function PythonLabPage() {
  useTitle('Python Lab');
  return (
    <article className="page python-lab theme-innovators">
      <header className="python-lab-head">
        <BrandLogo height={48} />
        <h1>
          <span aria-hidden="true">🐍</span> Python Lab
        </h1>
        <p>
          A Python editor and runner for practice and play. Your code runs <strong>inside this browser</strong> (Python 3 compiled to WebAssembly): nothing is uploaded, and no account or
          install is needed. Use <code>input()</code> to ask questions, <code>import turtle</code> to draw, and <code>import tkinter</code> for app windows.
        </p>
        <p className="hint">
          The <Link to="/courses/foundation">GIAST Foundation Program</Link> uses Python Lab from Week 3, and Young Innovators uses it in{' '}
          <Link to="/courses/young-innovators/modules/visual-python">Module 8, Weeks 58–63</Link>. Logic Bloom does not need Python. See{' '}
          <Link to="/about#python-lab">what Python Lab can and cannot do</Link>.
        </p>
      </header>
      <Suspense fallback={<p className="py-loading">Loading Python Lab…</p>}>
        <PythonWorkspace slot="lab" name="Python Lab playground" starter={PLAYGROUND_STARTER} />
      </Suspense>
    </article>
  );
}
