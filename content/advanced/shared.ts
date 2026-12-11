/**
 * Shared pieces for the GIAST NextGen Coders Lab Advanced Program (ages 13–14)
 * lesson content (content/advanced/module-*.ts).
 * Source: "GIAST NextGen Coders Lab Advanced Program Age 13 -14.pdf"
 * (see content/source/advanced.pdf-extract.json).
 *
 * Every Python starter and solution is run in real Pyodide by
 * tests/python/advanced-starters.test.ts, and every Web Lab starter is loaded
 * in the sandbox by tests/e2e/advanced.spec.ts.
 */
import type { PythonEnvironment, WebEnvironment, WebFile } from '../../src/courses/types';

export const ADV_PY_STEPS = [
  'Read the starter program first and predict what it will print.',
  'Press ▶ Run (or Ctrl+Enter) and compare the output with your prediction.',
  'Complete the “YOUR TURN” tasks in the comments, running after each small change.',
  'Stuck? Read the error message from the bottom up: it names the line and the type of error.',
  'Your code saves in this browser automatically. Use ⬇ Download .py to keep a copy or run it in VS Code.',
];

/** Build an Advanced Program Python Lab environment. */
export function py(
  file: string,
  starter: string,
  solution: string,
  expected: string,
  opts: { steps?: string[]; sampleInputs?: string[] } = {},
): PythonEnvironment {
  return {
    kind: 'python',
    file,
    starter,
    solution,
    steps: opts.steps ?? ADV_PY_STEPS,
    expected,
    turtle: false,
    sampleInputs: opts.sampleInputs,
  };
}

export const WEB_STEPS = [
  'Read index.html, style.css and script.js using the file tabs.',
  'Press ▶ Run to load the page in the sandboxed preview. Errors and console.log messages appear under the preview.',
  'Complete the “YOUR TURN” comments, pressing ▶ Run after each change.',
  'Use the preview width buttons to check the page at phone, tablet and desktop sizes.',
  'Your files save in this browser automatically. Use ⬇ Download to keep a copy you can open in VS Code.',
];

const f = (name: string, content: string): WebFile => ({ name, content });

/**
 * Build a Web Lab environment. `files` and `solution` map file names to content;
 * index.html, style.css and script.js are the usual three.
 */
export function web(
  slug: string,
  files: Record<string, string>,
  solution: Record<string, string>,
  expected: string,
  opts: { steps?: string[]; mockApi?: boolean } = {},
): WebEnvironment {
  return {
    kind: 'web',
    slug,
    files: Object.entries(files).map(([n, c]) => f(n, c)),
    solution: Object.entries(solution).map(([n, c]) => f(n, c)),
    steps: opts.steps ?? WEB_STEPS,
    expected,
    mockApi: opts.mockApi,
  };
}

/** A minimal HTML page that links style.css and script.js. */
export function page(title: string, body: string, opts: { module?: boolean } = {}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
${body}
  <script ${opts.module ? 'type="module" ' : ''}src="script.js"></script>
</body>
</html>
`;
}

/* ---------- Browser adaptations (shown on the lesson page) ---------- */

export const FILES_ADAPTATION =
  'How CodeLab runs this: Python Lab is real Python 3 running inside your browser (Pyodide). It has its own small, temporary file system, so open(), pathlib, csv and json really read and write files there. The starter creates its own sample files first. Files disappear when you press ■ Stop or reload the page, and Python cannot see the folders on your computer. Download your .py file to run it on real folders with Python and VS Code.';

export const MODULES_ADAPTATION =
  'How CodeLab runs this: Python Lab has one editor, so the starter writes your module file (for example password_tools.py) into Python Lab’s temporary file system and then imports it, exactly as Python imports a real .py file. On a computer you would create the two files side by side in VS Code. The import behaviour is the same.';

export const GIT_ADAPTATION =
  'How CodeLab teaches Git: real Git needs an install, and GitHub needs an account (GitHub requires users to be 13+, and the PDF asks for a parent’s guidance when setting one up). The Git simulator below practises init → add → commit → log inside this browser. Nothing is sent to GitHub. Use real Git and GitHub at home or in class with an adult.';

export const VSCODE_WEB_ADAPTATION =
  'How CodeLab runs this: the PDF builds pages in VS Code with a live-preview extension. CodeLab’s Web Lab gives you the same three files (index.html, style.css, script.js) and a live preview in a sandbox, so it works on any computer without installing anything. ⬇ Download gives you the real files to open in VS Code. Real DevTools are still available: right-click the preview and choose Inspect.';

export const GITHUB_PAGES_ADAPTATION =
  'Publishing: the PDF publishes with GitHub Pages. CodeLab cannot publish for you and never uploads your work. Download your files with ⬇ Download, then (with an adult, on an account that meets GitHub’s 13+ age rule) create a repository, upload the files and turn on Pages in the repository settings.';

export const MOCK_API_ADAPTATION =
  'How CodeLab runs this: Web Lab previews have no access to the real internet (for safety), so live public APIs are not called here. Instead, fetch() requests to https://api.example.com/… are answered by CodeLab’s built-in MOCK API: clearly labelled sample data that runs inside the sandbox, with realistic delays, status codes and errors. (example.com is a domain reserved for examples, so it is never a real service.) The fetch, JSON and error-handling code you write is exactly the code you would use with a real API; only the web address changes.';

export const FLASK_ADAPTATION =
  'How CodeLab runs this: Flask needs Python installed on a computer and cannot run inside a browser tab. In Python Lab you build the same API logic as plain Python: route functions that take a request and return JSON plus a status code, a tiny router, and a notes.json file in Python Lab’s temporary file system. The comments show the matching Flask decorator for each route so you can move the code to Flask on a computer. Nothing here pretends to be a real web server.';

export const SIM_SERVER_ADAPTATION =
  'How CodeLab runs this: your front-end talks to a SIMULATED server that runs inside the Web Lab sandbox (codelab.mockServer). It behaves like a real REST API (methods, JSON bodies, status codes, delays, a switch to make it fail) but nothing leaves your browser. To use a real Python API you run Flask on a computer and change one line: the API base URL.';

export const PANDAS_ADAPTATION =
  'How CodeLab runs this: the PDF uses Google Colab with pandas, matplotlib and scikit-learn. Those libraries are not part of CodeLab’s in-browser Python, and CodeLab never installs packages. Here you do the same work with Python’s standard library (csv, statistics, math) so you can see every step the library would do for you. The matching pandas line is shown in a comment, so the same analysis can be repeated in Colab or Jupyter with an adult-managed account.';

export const ML_ADAPTATION =
  'How CodeLab runs this: scikit-learn is not available in CodeLab’s in-browser Python, so you build the model yourself in plain Python on a small, clearly labelled sample dataset. It is a real model: it is trained on the training rows and tested on rows it has never seen. The matching scikit-learn lines are shown in comments so you can repeat the experiment in Colab or Jupyter.';

export const AI_SERVICE_NOTE =
  'CodeLab does not call any hosted AI service and never needs an API key. Hosted AI services are discussed as concepts only; the prompt-writing activity runs entirely on this page.';

/* ---------- Web Lab projects stored as real files ---------- */

/**
 * Web Lab starter and solution files live as real files in
 * content/advanced/web/<slug>/starter/ and content/advanced/web/<slug>/solution/,
 * so they can be opened in VS Code and are exactly what students download.
 * A solution folder only needs the files that change; the rest come from the starter.
 */
const WEB_RAW = import.meta.glob('./web/**/*.{html,css,js,json,txt,svg}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const rank = (n: string) => (n === 'index.html' ? 0 : n.endsWith('.html') ? 1 : n.endsWith('.css') ? 2 : n.endsWith('.js') ? 3 : 4);

export function webFiles(slug: string, kind: 'starter' | 'solution'): WebFile[] {
  const prefix = `./web/${slug}/${kind}/`;
  return Object.keys(WEB_RAW)
    .filter((k) => k.startsWith(prefix))
    .map((k) => f(k.slice(prefix.length), WEB_RAW[k]))
    .sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name));
}

/** A Web Lab environment whose files come from content/advanced/web/<slug>/. */
export function webLab(slug: string, expected: string, opts: { steps?: string[]; mockApi?: boolean } = {}): WebEnvironment {
  const starter = webFiles(slug, 'starter');
  if (!starter.some((x) => x.name === 'index.html')) throw new Error(`Web Lab project ${slug} has no starter index.html`);
  const changed = webFiles(slug, 'solution');
  if (!changed.length) throw new Error(`Web Lab project ${slug} has no solution files`);
  const solution = [...starter.filter((s) => !changed.some((c) => c.name === s.name)), ...changed].sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name));
  return { kind: 'web', slug, files: starter, solution, steps: opts.steps ?? WEB_STEPS, expected, mockApi: opts.mockApi };
}

/* ---------- Python Lab programs stored as real .py files ---------- */

/**
 * Modules 3 and 4 keep their Python starters and solutions as real files:
 * content/advanced/py/<file>.starter.py and content/advanced/py/<file>.solution.py.
 */
const PY_RAW = import.meta.glob('./py/*.py', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

/** A Python Lab environment whose code comes from content/advanced/py/<file>.{starter,solution}.py. */
export function pyFile(file: string, expected: string, opts: { steps?: string[]; sampleInputs?: string[] } = {}): PythonEnvironment {
  const base = file.replace(/\.py$/, '');
  const starter = PY_RAW[`./py/${base}.starter.py`];
  const solution = PY_RAW[`./py/${base}.solution.py`];
  if (starter === undefined || solution === undefined) throw new Error(`Python Lab program ${base} needs ${base}.starter.py and ${base}.solution.py`);
  return py(`${base}.py`, starter.replace(/\r\n/g, '\n'), solution.replace(/\r\n/g, '\n'), expected, opts);
}
