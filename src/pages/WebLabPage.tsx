import { lazy, Suspense } from 'react';
import { LoadingState } from '../components/LoadingState';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { useTitle } from '../hooks/useTitle';
import type { WebFile } from '../courses/types';

const WebLab = lazy(() => import('../weblab/WebLab'));

export const WEB_PLAYGROUND: WebFile[] = [
  {
    name: 'index.html',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My page</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Hello, web!</h1>
    <p>Edit index.html, style.css and script.js, then press ▶ Run.</p>
    <button id="greet">Say hello</button>
    <p id="message"></p>
  </main>
  <script src="script.js"></script>
</body>
</html>
`,
  },
  {
    name: 'style.css',
    content: `body {
  font-family: system-ui, sans-serif;
  margin: 0;
  background: #f4f6fb;
  color: #1d2433;
}

main {
  max-width: 640px;
  margin: 40px auto;
  padding: 24px;
  background: white;
  border-radius: 12px;
}

button {
  font: inherit;
  padding: 8px 16px;
  border-radius: 8px;
  border: 0;
  background: #3949ab;
  color: white;
  cursor: pointer;
}
`,
  },
  {
    name: 'script.js',
    content: `const button = document.querySelector('#greet');
const message = document.querySelector('#message');

button.addEventListener('click', () => {
  message.textContent = 'Hello! You clicked at ' + new Date().toLocaleTimeString();
  console.log('Button clicked');
});
`,
  },
];

/** Web playground (HTML, CSS and JavaScript). NextGen Coders Lab lessons open their own Web Lab. */
export function WebLabPage() {
  useTitle('Web Lab');
  return (
    <article className="page web-lab-page theme-advanced">
      <header className="python-lab-head">
        <BrandLogo height={48} />
        <h1>
          <span aria-hidden="true">🌐</span> Web Lab
        </h1>
        <p>
          Build web pages with HTML, CSS and JavaScript and see them straight away. Your page runs in a <strong>locked-down preview</strong> inside this browser: it cannot reach the internet, other
          websites or your CodeLab data, and nothing is uploaded. Practice data comes from a labelled mock API at <code>https://api.example.com/</code>.
        </p>
        <p className="hint">
          <Link to="/courses/advanced">NextGen Coders Lab</Link> uses Web Lab in Modules 2–4. See <Link to="/about#web-lab">what Web Lab can and cannot do</Link>.
        </p>
      </header>
      <Suspense fallback={<LoadingState label="Loading Web Lab…" detail="The editor and preview appear in a moment." minHeight={560} testId="web-loading" />}>
        <WebLab slot="lab" name="Web Lab playground" starter={WEB_PLAYGROUND} mockApi />
      </Suspense>
    </article>
  );
}
