# GIAST CodeLab 1.1.0: final audit and deployment report

Date: 10 December 2026. Machine: the owner's Windows 11 PC, project folder `C:\Users\guddu\Codes\Giast Codelab`.

Status labels: **PASS** (executed and verified), **FAIL** (executed and failed), **BLOCKED** (external blocker or missing approval), **NOT TESTED** (not attempted).

## Summary

| Area | Status |
|---|---|
| In-browser Python Lab (Pyodide 314.0.8 in a Web Worker, self-hosted) | PASS |
| Browser turtle and canvas | PASS |
| Young Innovators Weeks 58-63 on Python Lab | PASS |
| Logic Bloom unchanged; Weeks 26-34 still Scratch Pen | PASS |
| 108 lessons, 15 modules, 40 Scratch starters, 6 notebooks preserved | PASS |
| Official GIAST logo, favicon, metadata | PASS |
| Regression (typecheck, Vitest, build, Playwright Chrome and Edge, notebooks) | PASS |
| Vercel project created and linked | PASS |
| Vercel production deployment to https://giast-codelab.vercel.app (owner approved) | PASS: deployed and verified with the full browser suite |
| Vercel Preview deployment | BLOCKED by Vercel: a project's first deployment must be production; later updates can use Preview |
| Custom domain `codelab.giast.xyz` | BLOCKED: `giast.xyz` has no DNS |
| Release ZIP built and checked from a clean extraction | PASS |

The site is deployed at https://giast-codelab.vercel.app and passed the full browser suite there. It is not described as production ready for schools: legal review, real-device and Firefox/Safari testing, and the custom domain are still open (section 14).

## 1. Existing project audit

- Folder is not a Git repository, so there was no Git status to preserve. A full backup was taken before any edit: `C:\Users\guddu\Codes\giast-backups\codelab-before-python-20261210-2235.tar.gz` (excludes only regenerable folders: `node_modules`, `dist`, `test-results`, `public/scratch/gui`).
- Baseline before changes: `npm run typecheck` PASS (0 errors); `npx vitest run` PASS, 387/387.
- System Node is 23.0.0, outside the project's supported range; all commands used the portable Node 22.24.0 at `C:\Users\guddu\Codes\giast-tools\node-v22.24.0-win-x64` (system Node untouched).
- Only one source file was removed: `content/young-innovators/m8-python-colab.ts`, replaced by `m8-python.ts` (the old file is in the backup). No test was removed.

## 2. Curriculum preservation and Python week mapping

- 108 lessons and 15 modules unchanged in number and order; checked by `tests/curriculum` (PASS).
- Logic Bloom: no Python anywhere (new test "Logic Bloom has no Python lessons", PASS).
- Young Innovators Weeks 26-34 still use Scratch Pen; no lesson before Week 58 uses Python (test PASS).
- Weeks 58-63 (Module 8 "visual-python") open Python Lab inside the lesson, each with its own starter and solution from `content/young-innovators/python-starters.ts`:

| Week | Starter file | Focus (from the curriculum PDF) |
|---|---|---|
| 58 | `yi-58-meet-python.py` | first turtle program, commands, the `forwrad` typo |
| 59 | `yi-59-shapes-and-angles.py` | loops, regular polygons, exterior angles |
| 60 | `yi-60-reusable-functions.py` | functions reused for a scene |
| 61 | `yi-61-parameters-and-spirals.py` | parameters, growing spiral, missing-argument TypeError |
| 62 | `yi-62-python-mini-challenge.py` | debugging a seeded bug (`right(9)` → `right(91)`) |
| 63 | `yi-63-creative-gallery.py` | commented gallery piece, milestone rubric 35/30/20/15 %, PNG/SVG export instead of `.eps` |

- The six Colab notebooks are kept and offered as an optional download ("Prefer Google Colab?").

## 3. Python runtime and turtle implementation

- Pyodide **314.0.8** (CPython 3.14.2) pinned exactly in `package.json`; `scripts/copy-pyodide.mjs` copies the core files to `public/pyodide/314.0.8/` and writes `VERSION.json` with SHA-256 hashes. No CDN.
- Runs in a module Web Worker (`src/python/python.worker.ts`); network and storage APIs (fetch, XHR, WebSocket, WebTransport, EventSource, IndexedDB, Cache, importScripts, BroadcastChannel, nested workers, RTCPeerConnection) are removed from the worker before student code runs.
- Limits: 5 s run timeout (worker terminated and recreated), Stop button, 50,000-character output limit, 200,000 turtle commands, 100 KB program size. `input()` raises a friendly error.
- Errors: real tracebacks trimmed to the student's `main.py` lines, child-friendly explanation, error line highlighted in the editor.
- Turtle: GIAST's own `turtle` module (`src/python/py/turtle.py`) with the common API (movement, heading, circle, fill, colours/colormode, pensize, dot, write, stamp, shapes, speed, clear/reset, Screen, functional API, done/mainloop). Drawing commands are validated on the main thread and drawn on a canvas with animation, grid, skip-animation, PNG and SVG export. Events, timers, dialogs, bgpic, custom shapes and undo raise `TurtleGraphicsError`.
- Storage: IndexedDB `kv` key `python:code:<slot>`, separate from Scratch projects; autosave, restore, `.py` download and validated `.py` import; listed on My work.
- Details: `docs/PYTHON_LAB.md`.

## 4. Python test counts and exit codes

| Suite | Count | Exit |
|---|---|---|
| `tests/python/runtime.test.ts` (real Pyodide in Node) | 51 passed | 0 (within the Vitest run) |
| `tests/python/controller.test.ts` | 15 passed | 0 (within the Vitest run) |
| `tests/e2e/python.spec.ts` (Chrome, real worker) | 13 passed | 0 (within the Playwright run) |
| `tests/e2e/responsive.spec.ts` (phone 375×812, tablet 768×1024) | 4 passed | 0 |

All 20 required Python checks (prompt Part H items 1-20) are covered; the mapping is listed in `docs/TESTING.md`. All six starters and solutions run without errors in both the Node runtime tests and the browser.

## 5. Regression results (final run, 10 Dec 2026)

| Check | Result |
|---|---|
| `npm run typecheck` | PASS, exit 0 |
| `npx vitest run` | PASS, 9 files, 454/454, exit 0 |
| `npm run build` | PASS, exit 0 |
| Playwright, Chrome, against `vite preview` | PASS, 36/36, exit 0 |
| Playwright, Edge, against `vite preview` | PASS, 35/35 (before `perf.spec.ts` was added) |
| Notebooks, local Jupyter kernel | PASS, 6/6 |
| Scratch workflow and all 40 starters in the real Scratch VM | PASS (in the Playwright runs) |
| Docker image with the new Nginx `/pyodide/` rules | NOT TESTED in this phase |
| Firefox, Safari, real phones and tablets, Google Colab | NOT TESTED |

Raw logs: `docs/test-reports/python-vercel/`.

## 6. Branding and logo

- The supplied logo is stored byte-for-byte as `public/brand/giast-logo-original.jpg` (SHA-256 `8780dd9fd7e8359c84fa7477363bed4a77ab872b0bebb2d26d89d6495e8ee065`, 200×200 JPEG).
- Derived files are crops and resizes only, made reproducibly by `scripts/make-brand-assets.py`: header logo (PNG, WebP, 2x), globe mark, favicons (ICO, 16/32/48 PNG), Apple touch icon, 192/512 app icons, Open Graph image. Nothing was redrawn or recoloured.
- Used in the header, home hero, loading screen, footer, 404, source page, About and Python Lab. Title, description, manifest and Open Graph/Twitter metadata updated. Name shown as "GIAST CodeLab"; organisation "GIAST — Global Institute for Advanced Science and Technology".

## 7. Vercel deployment

- Config: `vercel.json` (Vite framework, `npm ci`, `npm run build`, output `dist`, one SPA rewrite that excludes `/assets`, `/pyodide`, `/scratch`, `/notebooks`, `/licenses`, `/brand`, the source ZIP and any path with a file extension; caching and security headers including a CSP with `'wasm-unsafe-eval'`), `.vercelignore`, `engines.node` 22.x.
- CLI: `vercel@68.9.0` via `npx`. The owner signed in through the normal interactive device login; no token was stored in the project or shown in chat.
- Project `giast-codelab` created on the owner's Vercel account (it had no projects or domains before) and linked. The link files `.vercel/` and `.env.local` (an OIDC token) are excluded from Git, uploads, the source archive and the release ZIP.
- **Preview: BLOCKED by Vercel.** Vercel refuses a Preview as a project's first deployment (`first_deployment_production`). The owner approved deploying the first version as production to the project's own new address `giast-codelab.vercel.app` (no existing site or domain affected). Later updates can go to Preview first.

## 8. Production deployment

PASS. Approved by the owner on 10 Dec 2026 (project chat, "Option 1").

- Command: `npx --yes vercel@68.9.0 deploy --prod --yes` (portable Node 22.24.0). Exit 0. Vercel built the site itself from the uploaded source (`npm ci`, `npm run build`); the build log shows only npm deprecation warnings, no errors.
- Deployment `giast-codelab-n1u7qgs1f-bkpct.vercel.app`, production URL **https://giast-codelab.vercel.app** (public; Vercel Authentication protects only the per-deployment preview URLs).
- HTTP checks (curl): home, a deep course link and `/python-lab` return 200 (SPA rewrite); `pyodide.asm.wasm` 200 `application/wasm`, 9,597,892 bytes, `max-age=31536000, immutable`; `pyodide.mjs`, logo, favicon, notebook (`application/x-ipynb+json`), source ZIP and Scratch editor 200; a missing `.js` and `/.env.local` return 404 (not rewritten to the app). Pages carry the CSP (with `'wasm-unsafe-eval'`), `nosniff`, `no-referrer`, `SAMEORIGIN`, COOP and Permissions-Policy headers.
- Browser verification: the full Playwright suite in Chrome against the live site, `E2E_BASE_URL=https://giast-codelab.vercel.app`: **36 passed, exit 0** (all 108 lessons, Scratch editor and 40 starters, Python Lab, all six Python lessons, `.py`/`.sb3` flows, reloads, phone/tablet, no student code leaving the site). Log: `docs/test-reports/python-vercel/e2e-vercel-production.txt`.
- Live first load of `/python-lab`: 7.5 s cold to "Python ready" from this PC's connection, 15.1 MB transferred; restart 3.9 s.
- Rollback: `npx --yes vercel@68.9.0 rollback` or "Instant Rollback" in the Vercel dashboard (see `docs/VERCEL_DEPLOYMENT.md`).
- Updating later: `npx --yes vercel@68.9.0 deploy` (Preview), check it, then `npx --yes vercel@68.9.0 deploy --prod`.

## 9. Domain and DNS

- `giast.xyz` returned NXDOMAIN (Google DNS and the local resolver) on 10 Dec 2026, so `codelab.giast.xyz` cannot be attached yet. The owner has the domain and will connect it later. No DNS or domain setting was changed.
- To add it later: register/activate `giast.xyz`, add the domain in the Vercel project, then create the CNAME record Vercel shows. Any DNS change needs the owner's approval. Steps: `docs/VERCEL_DEPLOYMENT.md`.

## 10. Bundle size and first load

| Item | Size |
|---|---|
| Main app bundle `index-*.js` | 1,016.6 KB (329.2 KB gzip); baseline was about 996 KB |
| Python Lab chunk (lazy, editor + UI) | 490.9 KB (165.0 KB gzip) |
| Python worker chunk | 31.2 KB |
| Pyodide runtime (wasm 9.6 MB, stdlib 2.5 MB, asm.mjs 1.25 MB, lock 0.12 MB) | about 13.5 MB, cached immutably |
| Total transferred, cold load of `/python-lab` | 15.1 MB |
| Cold start to "Python ready" (Chrome, local preview) | 3.6 s and 4.5 s in two runs |
| Cold start to "Python ready" (Chrome, live Vercel site) | 7.5 s |
| Restart after Stop/timeout | 2.5 s and 3.5 s |

Pyodide is loaded only when Python Lab or a Python lesson is opened; a Playwright test checks that Scratch-only lessons never request it.

## 11. Security and privacy limitations

- No accounts, analytics, ads or tracking were added. Student code runs only in the browser and is never sent anywhere; a Playwright test checks that no request with student code leaves the site.
- The worker removes network APIs, but WebAssembly isolation in a browser is not a security sandbox against a determined attacker running their own code in their own browser; it protects students from accidental network use, not from themselves.
- Work lives in the browser's IndexedDB and can be lost if site data is cleared; students are told to download `.py`/`.sb3` copies.
- No legal or COPPA certification is claimed; legal review is still needed before public launch. Details: `docs/PRIVACY_AND_SECURITY.md`, `docs/KNOWN_LIMITATIONS.md`.

## 12. Files changed and docs added

- New: `src/python/*` (worker, controller, session, protocol, editor, canvas, workspace, lesson panel, errors, files, turtle scene, `py/turtle.py`, `py/harness.py`), `src/pages/PythonLabPage.tsx`, `src/components/BrandLogo.tsx`, `content/young-innovators/m8-python.ts`, `content/young-innovators/python-starters.ts`, `scripts/copy-pyodide.mjs`, `scripts/make-brand-assets.py`, `public/brand/*`, favicons, `public/site.webmanifest`, `vercel.json`, `.vercelignore`, the five new test files.
- Changed: course types and index, lesson page, layout, home, about, privacy, My work, 404, source page, storage notice, routes, global CSS, `index.html`, `package.json`/lock (version 1.1.0, pinned Python dependencies), `vite.config.ts`, `tsconfig.json`, `vitest.setup.ts`, Docker Nginx and CSP, ignore files, source-archive script, four existing test files (equal or stronger checks).
- Docs added: `docs/PYTHON_LAB.md`, `docs/VERCEL_DEPLOYMENT.md`, `docs/PRIVACY_AND_SECURITY.md`, `CHANGELOG.md`, `public/brand/README.md`, this report. Updated: `README.md`, `architecture.md`, `docs/IMPLEMENTATION_PROGRESS.md`, `docs/KNOWN_LIMITATIONS.md`, `docs/TESTING.md`, `docs/RELEASE_NOTES.md`, `docs/THIRD_PARTY_NOTICES.md`, SBOM and licence inventory, curriculum mapping and audit.

## 13. Release ZIP

- File: `C:\Users\guddu\Codes\GIAST_CODELAB_PYTHON_VERCEL_RELEASE.zip`; its size and SHA-256 are in `GIAST_CODELAB_PYTHON_VERCEL_RELEASE.zip.sha256` next to it (a file cannot contain its own hash).
- Excluded: `node_modules`, `.git`, `.vercel`, `.env` and `.env.*` (except `.env.example`, which holds no secrets), `dist`, logs, `test-results`, caches, and the two generated runtime folders `public/scratch/gui` and `public/pyodide`, which `npm ci && npm run build` recreates from the lockfile-pinned packages (Pyodide hashes are written to `public/pyodide/314.0.8/VERSION.json`).
- Clean-copy check: PASS. The ZIP was extracted into a new empty temporary folder; there `npm ci` exit 0, `npm run build` exit 0 (Pyodide 314.0.8 runtime and Scratch editor recreated), `npm run typecheck` exit 0, `npx vitest run` 454/454 exit 0. Log: `docs/test-reports/python-vercel/clean-copy-from-zip.txt`. The ZIP was rebuilt once afterwards only to add this report's deployment results and the test logs (documentation files; no code changed).

## 14. Blockers and untested items

- BLOCKED: custom domain `codelab.giast.xyz` (`giast.xyz` has no DNS yet; owner will connect it later). Vercel Preview for the first deployment (Vercel rule).
- Still needed before relying on it in schools: legal/privacy review, teacher review of the lessons.
- NOT TESTED: Firefox, Safari, real phones and tablets, Edge against the live site (Edge passed locally), Google Colab, the Docker image with the new `/pyodide/` rules, the Scratch online media library and hardware extensions.

## 15. Local start and restart commands (PowerShell)

Start the development server (http://localhost:5173):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Users\guddu\Codes\giast-tools\start-dev.ps1"
```

Build and preview the production build (http://localhost:4173):

```powershell
$env:PATH = "C:\Users\guddu\Codes\giast-tools\node-v22.24.0-win-x64;$env:PATH"; cd "C:\Users\guddu\Codes\Giast Codelab"; npm run build; npm run preview
```

Run the tests:

```powershell
$env:PATH = "C:\Users\guddu\Codes\giast-tools\node-v22.24.0-win-x64;$env:PATH"; cd "C:\Users\guddu\Codes\Giast Codelab"; npm run typecheck; npx vitest run; $env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"; npx playwright test
```

To restart, stop the running server with Ctrl+C in its window and run the start command again.
