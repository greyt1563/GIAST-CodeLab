# Architecture

GIAST CodeLab is a static single-page application. Everything runs in the student's browser; the server only serves files. There is no backend, database, authentication or analytics.

```
Browser
├── React app (src/)                       routes, pages, lesson renderer, activities, storage
│   ├── curriculum data (content/ → src/courses)
│   ├── activity engine (src/activities, src/simulations)
│   ├── Scratch panel (src/scratch) ──postMessage──► iframe /scratch/editor.html
│   │                                                  └── scratch-gui standalone build (AGPL) + editor-host.js
│   ├── Python Lab (src/python, lazy chunk) ──postMessage──► module Web Worker (python.worker.ts)
│   │     CodeMirror editor, turtle canvas,                   └── Pyodide 314.0.8 (CPython 3.14 → WebAssembly)
│   │     input() box, GUI window (GuiWindow)                     from /pyodide/314.0.8/ + turtle.py + tkinter/ + harness.py
│   │       └─ SharedArrayBuffer (input answers, when cross-origin isolated)
│   ├── local file tools (src/tools/localFiles.ts: canvas image convert/cartoon, SHA-256 duplicates)
│   ├── optional Colab notebooks (download .ipynb)
│   └── IndexedDB "giast-codelab" (src/storage; Python code under kv "python:code:*")
Server: static files only: Vercel (vercel.json) or Nginx (docker/nginx.conf) serving dist/
```

## Repository layout

| Path | Contents |
|---|---|
| `content/` | Curriculum data: `courses.ts` (course and module descriptions), `logic-bloom/m1..m6*.ts`, `young-innovators/m1..m9*.ts` (one `LessonContent` per week), `source/*.pdf-extract.json` (text extracted from the PDFs) |
| `src/courses/` | Types and the merge layer that builds Course → Module → Lesson |
| `src/pages/` | Route components |
| `src/activities/` | Activity types, reusable activity components and the registry |
| `src/simulations/` | Pure simulation models and their canvas views |
| `src/scratch/` | Scratch iframe bridge and panel |
| `src/python/` | Python Lab: worker, controller, session, turtle scene/canvas, editor, workspace, lesson panel, file I/O, error explanations; `py/turtle.py` (browser turtle) and `py/harness.py` (run harness); Colab helper and panel |
| `src/storage/` | IndexedDB wrapper and `.sb3` validation |
| `src/hooks/` | Persistent state, progress, page title |
| `public/scratch/` | Editor host page (`editor.html`, `editor-host.js`, `config.js`, `public-path.js`); `gui/` is generated |
| `public/assets/starters/` | 40 generated starter `.sb3` projects |
| `public/notebooks/` | 6 generated notebooks (optional Colab route) |
| `public/pyodide/` | Generated: pinned Pyodide runtime (`scripts/copy-pyodide.mjs`) |
| `public/brand/` | Official GIAST logo (original + web copies, `scripts/make-brand-assets.py`) |
| `scripts/` | PDF extraction, Scratch copy/patch, starter and notebook generators, licence inventory, source archive |
| `tests/` | `curriculum/`, `unit/`, `integration/` (Vitest), `e2e/` (Playwright), `notebooks/` (Python) |
| `docker/` | Nginx configuration and security headers |

`content/` sits outside `src/` on purpose: it is curriculum data written by people, kept apart from UI code, and it is what a teacher would edit. The spec's suggested layout put tests under `tests/` too; this is kept.

## Routing

React Router (`src/app/routes.tsx`), `BrowserRouter` with `basename = import.meta.env.BASE_URL` so the app can live under a sub-path.

| Route | Page |
|---|---|
| `/` | Home |
| `/courses` | Course list |
| `/courses/:courseId` | Course overview with modules and progress |
| `/courses/:courseId/modules/:moduleSlug` | Module (or Foundation Grade) overview with its weeks, grouped by month for the Foundation Program |
| `/courses/:courseId/modules/:moduleSlug/week-NN` | Lesson |
| `/scratch-lab` | Scratch Lab playground: the lesson's Scratch workspace without a lesson, saved in its own slot (`lab`) |
| `/python-lab` | Python Lab playground (optional; not part of any course sequence) |
| `/my-work`, `/privacy`, `/about`, `/source` | Utility pages |
| `*` | Not found (also used when a week is requested under the wrong module) |

Nginx (and the `vercel.json` rewrite) answer every non-file path with `index.html`, so deep links work on reload; static folders and any path with a file extension are never rewritten.

## Curriculum data

1. `scripts/extract_cols.py` and `scripts/parse_weeks.py` read both PDFs with pdfplumber (two-column split) and write `content/source/*.pdf-extract.json`: one record per week with title, PDF page, hook, objectives, concepts, vocabulary, platform, guided demo, hands-on, challenge, output, misconception, coaching, debugging, assessment, extension and next week.
2. Each `content/<course>/m*.ts` file holds the Giast-written lesson content for its weeks (`LessonContent`): platform, explanations, vocabulary meanings, guided steps, the activity data for hands-on/challenge/debug/check, the practice environment, the expected output, and any `overrides`/`approvedChange`/`adaptation` notes.
3. Foundation Program: `scripts/extract_foundation.py` writes `content/source/foundation.pdf-extract.json` (one record per weekly slide: grade, month, page, title, intro label and the session fields). `content/foundation/grade-1..4.ts` hold the CodeLab-written lesson content (`FoundationLessonContent`). `foundationLesson()` in `src/courses/index.ts` combines them into a normal `Lesson` plus `lesson.session` (type, 120-minute plan, month name). In `content/courses.ts` the course has `unitLabel: "Grade"`, and each grade lists its `months`.
4. `src/courses/index.ts` merges them: overrides > Giast content > PDF text, and assigns each week to its module by the week ranges in `content/courses.ts`. It throws at start-up if any week has no content, so a missing lesson cannot ship silently.

## Lesson rendering

`src/pages/LessonPage.tsx` renders every section from the `Lesson` object, gives each a stable id (`#hook`, `#objectives`, `#learn`, `#vocabulary`, `#guided`, `#hands-on`, `#challenge`, `#debug`, `#check`, `#extension`, `#expected`), and records completion of the hands-on, debug and check parts in IndexedDB (`progress/<lessonId>`). Foundation lessons add `#session` (rendered by `src/lessons/SessionPlan.tsx`) and a visible browser-adaptation note. The Scratch workspace is created only when the student presses "Open the Scratch workspace", so lesson pages stay fast.

## Activity engine

Activities are plain data (`src/activities/types.ts`, a discriminated union of 33 types; the 7 Foundation ones are in `src/activities/foundation.tsx`). `ActivityRenderer` looks the type up in `ACTIVITY_REGISTRY` and renders the matching component with `{activity, storageKey, onStatusChange}`. Components save their state with `usePersistentState` (IndexedDB, debounced, flushed on unmount) and report `not-started | in-progress | complete`. Checking logic is pure and unit-tested (`runGrid`, `shortestPath`, `polygonMatches`, the classifier, the simulation models). No lesson file contains activity logic.

Simulations (`src/simulations/models.ts`) are deterministic step functions (seeded random numbers) drawn on a canvas by `SimulationView`. The AI-literacy classifier is a nearest-neighbour model over small made-up datasets in `src/activities/datasets.ts`; nothing is sent anywhere.

## Scratch integration

- `scripts/copy-scratch-gui.mjs` copies the official standalone build of `@scratch/scratch-gui` into `public/scratch/gui/` and makes its webpack public path configurable (the only change; documented for AGPL §5).
- `public/scratch/editor.html` loads it in an iframe on the same origin. `editor-host.js` creates the GUI with project id `0`, disables sharing/saving/community features and analytics, supplies a storage helper that never uploads, and exposes a small `postMessage` protocol:
  - requests from the app: `{target:'giast-scratch', type:'load'|'export'|'green-flag'|'stop'|'info', requestId, data}`
  - events and responses: `{source:'giast-scratch', type:'ready'|'changed'|'run-state'|'error'|'response', ...}`
  Messages are accepted only from the same origin and the expected window.
- `src/scratch/bridge.ts` wraps the protocol in promises with timeouts; `ScratchPanel.tsx` provides the toolbar, autosave and dialogs.

## Project storage

IndexedDB database `giast-codelab` (version 1):
- `projects` store, key `lessonId`: `{lessonId, name, data: ArrayBuffer (.sb3), size, updatedAt}`.
- `kv` store: activity answers, notes and progress.

Autosave runs 1.5 s after the editor reports a change, and immediately when the tab is hidden or closed. The status shows Saving / Saved at time / Save failed (with the reason and a prompt to download). Import validates the file (`src/storage/sb3.ts`: extension, size, ZIP signature, `project.json`, Stage present, Scratch 3 version) before asking for confirmation. My Work can request persistent storage (`navigator.storage.persist()`) and clear everything.

## Python Lab

Detailed in [`docs/PYTHON_LAB.md`](docs/PYTHON_LAB.md).

- `PythonLessonPanel` / `PythonLabPage` lazy-load `PythonWorkspace` (editor chunk ≈ 165 KB gzip). Nothing Python-related loads on other pages.
- `PythonController` (main thread) owns one module worker: `init` → `ready`; `run` → streamed `stdout`/`stderr`/`turtle` messages → `done`. A 5 s timer, the Stop button and an `output-limit` message all **terminate** the worker and start a fresh one; messages from an old worker are ignored.
- `python.worker.ts` dynamically imports `/pyodide/<version>/pyodide.mjs`, calls `loadPyodide({indexURL})`, then `setupSession` (shared with the Node tests) writes `/giast/turtle.py`, registers the `_giast_bridge` JS module (the only Python→page channel), loads `harness.py`, and finally removes network/storage APIs from the worker scope.
- `harness.py` compiles student code as `main.py`, runs it in a fresh namespace, and returns JSON `{ok}` or `{type, message, line, traceback}` with only the student's frames.
- `turtle.py` keeps all turtle state in Python and emits drawing primitives (`line`, `move`, `fill`, `dot`, `text`, `stamp`, `turtle`, `bg`, `clear` …) in JSON batches. `turtleScene.ts` validates and applies them to a display list; `TurtleCanvas` draws it (animated by `speed()`), and exports PNG/SVG.
- `input()`: in cross-origin isolated pages the worker blocks on a `SharedArrayBuffer` (`Atomics.wait`) until the page writes the answer ("shared" mode); elsewhere the harness raises a "needs input" signal and the controller re-runs the program with the answers so far, a fixed `random` seed and already-shown output hidden ("replay" mode).
- `tkinter/` (CodeLab Browser GUI): Python widgets keep their state and emit a JSON window snapshot; `mainloop()` ends the main program but keeps the worker in "app" mode. `GuiWindow.tsx` draws the snapshot with HTML/SVG and sends clicks, keys, typed text and timer ticks back (`gui-event` messages); each callback has the 5 s limit.
- `files.ts` stores code in IndexedDB `kv` under `python:code:<slot>` (separate from the Scratch `projects` store) and validates `.py` imports.

## Colab notebooks (optional)

`scripts/build_notebooks.py` generates six notebooks. The lesson's Colab panel offers "Download notebook" plus a link to Google Colab with upload instructions. If `VITE_COLAB_GITHUB_PATH` is set at build time (notebooks published in a public GitHub repository), a direct `https://colab.research.google.com/github/<owner>/<repo>/blob/<branch>/<path>/<file>.ipynb` link is shown instead (`src/python/colab.ts`). Colab cannot open files from an arbitrary website, so this is the only direct-link method that does not need a backend or Google Drive.

## Vercel

`vercel.json`: framework `vite`, `npm ci`, `npm run build`, output `dist`; one SPA rewrite that skips static folders and file paths; immutable caching for `/assets/*` and the versioned `/pyodide/*`; revalidated HTML; the same security headers and CSP as Docker (plus `'wasm-unsafe-eval'`), and `Cross-Origin-Opener-Policy: same-origin` + `Cross-Origin-Embedder-Policy: credentialless` for `input()`. No Functions. See [`docs/VERCEL_DEPLOYMENT.md`](docs/VERCEL_DEPLOYMENT.md).

## Security limits

The Worker + WebAssembly sandbox, the worker's removal of network/storage APIs and the CSP keep student Python away from the page, its storage and the network, but a worker is not a perfect security boundary. See [`docs/PRIVACY_AND_SECURITY.md`](docs/PRIVACY_AND_SECURITY.md).

## Docker and Nginx

`Dockerfile` stage 1 (`node:22-alpine`) runs `npm ci` and `npm run build`; stage 2 (`nginx:1.29-alpine`) serves `dist/` on port 8080 with `docker/nginx.conf`: SPA fallback, `/healthz`, a real 404 for missing files, no dotfiles, long caching for hashed bundles, gzip, and security headers including a Content Security Policy (`docker/security-headers.conf`). `docker-compose.yml` runs it read-only with a health check.

## Extension points

- New lesson content: add or edit a `LessonContent` entry in `content/`; tests check every lesson's structure and activity data.
- New activity type: add its data type to `types.ts`, a component, and a registry entry; the curriculum tests fail if a lesson uses an unregistered type.
- New simulation: add a pure model to `models.ts` and a view case in `SimulationView.tsx`.
- Another course: add its metadata to `content/courses.ts`, its PDF extract, and its content files; routes are generic.
- Hosting the Scratch media library yourself: point `libraryAssetHost` in `public/scratch/config.js` at a mirror.
