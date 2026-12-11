# Testing

## Release 1.3.0 (Advanced Program): Windows PC, 2026-12-11

Baseline 830/830; final: TypeScript clean, Vitest 1,238/1,238, build OK, Playwright (Chrome) 66/66, notebooks pass. Full details, new tests, changed tests and bugs found: [TEST_REPORT_ADVANCED_PROGRAM.md](TEST_REPORT_ADVANCED_PROGRAM.md). Raw logs: [`test-reports/advanced/`](test-reports/advanced/).

## Release 1.2.0 (GIAST Foundation Program): Windows PC, 2026-12-11

Environment: Windows 11, portable Node 22.24.0, npm 10, Google Chrome (system install), notebook venv with Python 3.13. Raw logs: [`test-reports/foundation/`](test-reports/foundation/).

| Suite | Command | Result |
|---|---|---|
| Baseline before any change | `npx vitest run` | PASS: 454/454 ([baseline-vitest.txt](test-reports/foundation/baseline-vitest.txt)) |
| TypeScript | `npm run typecheck` | PASS, exit 0 |
| Vitest (13 files, includes real Pyodide in Node) | `npx vitest run` | PASS: 812 passed, 0 failed ([final-vitest.txt](test-reports/foundation/final-vitest.txt)) |
| Production build | `npm run build` | PASS, exit 0; main bundle 1,341 KB (433 KB gzip) |
| Playwright, Chrome, `vite preview` (all specs, incl. 14 new Foundation tests) | `CHROME_PATH=...chrome.exe npx playwright test` | PASS: 50 passed, exit 0 ([final-e2e.txt](test-reports/foundation/final-e2e.txt)) |
| Notebooks (local kernel) | `giast-tools\nb-venv\Scripts\python.exe tests/notebooks/test_notebooks.py` | PASS: 6/6 |
| Vercel Preview | `vercel deploy` (preview) | Deployed (READY); browser checks BLOCKED by Vercel Authentication (see FINAL_FOUNDATION_RELEASE_AUDIT.md) |
| Edge, Firefox, Safari (native replay-mode input()), real phones/tablets | | NOT TESTED |

New tests: `tests/curriculum/foundation.test.ts` (7), `tests/python/foundation-starters.test.ts` (120: 118 programs, Snake play-through, timers), `tests/unit/localFiles.test.ts` (9), new `input()` and GUI cases in `tests/python/runtime.test.ts`, 4 Foundation page tests in `tests/integration/pages.test.tsx`, `tests/e2e/foundation.spec.ts` (14).

Tests changed, and why (no assertion removed or loosened):
- `tests/curriculum/curriculum.test.ts`: 3 courses and 172 lessons (was 2 / 108); Logic Bloom 39 and Young Innovators 69 checks unchanged; the "no Python before Week 58" rule now applies to Young Innovators only.
- `tests/curriculum/audit.test.ts`: the PDF audit of the two original courses is limited to those courses (the Foundation audit is `foundation.test.ts`).
- `tests/python/runtime.test.ts`: "input() explains that it is not available" became "input() pauses the program and asks the page for an answer", because `input()` is now supported.
- `tests/e2e/routes.spec.ts`: 172 lesson URLs (was 108), with per-course counts.
- Timeouts only: the "every activity mounts" test (587 activities now) has 120 s, the 100,000-line output-flood test 30 s, and `python.spec.ts` waits for "Python ready" after a reload before running (the full suite loads Python on 59 extra lesson pages in parallel, which slowed that reload past the 20 s poll).

Bugs found by these tests and fixed: Foundation lessons crashed the page-render test where no Web Worker exists (Python Lab now reports that it cannot start); a closed CodeLab GUI window left an empty pane; a cartoon-filter type error; starter/solution programs whose sample answers did not fit (Weeks 22, 29, 32).

## Release 1.1.0 (Python Lab, branding, Vercel): Windows PC, 2026-12-10

Environment: Windows 11, portable Node 22.24.0, npm 10, Google Chrome and Microsoft Edge (system installs), notebook venv with Python 3.13. Raw logs: [`test-reports/python-vercel/`](test-reports/python-vercel/).

| Suite | Command | Result |
|---|---|---|
| Baseline before any change | `npm run typecheck`, `npx vitest run` | PASS: 0 errors; 387/387 ([py-baseline-vitest.txt](test-reports/python-vercel/py-baseline-vitest.txt)) |
| TypeScript | `npm run typecheck` | PASS, exit 0 |
| Vitest (9 files, includes real Pyodide in Node) | `npx vitest run` | PASS: 454 passed, 0 failed, exit 0 ([final-vitest.txt](test-reports/python-vercel/final-vitest.txt)) |
| Python runtime only | `npm run test:python` | included above: `tests/python/runtime.test.ts` 51, `tests/python/controller.test.ts` 15 |
| Production build | `npm run build` | PASS, exit 0 ([final-build.txt](test-reports/python-vercel/final-build.txt)) |
| Playwright, Chrome, `vite preview` | `CHROME_PATH=...chrome.exe npx playwright test` | PASS: 36 passed, exit 0 ([final-e2e-chrome.txt](test-reports/python-vercel/final-e2e-chrome.txt)) |
| Playwright, Edge, `vite preview` | `CHROME_PATH=...msedge.exe npx playwright test` | PASS: 35 passed (run before `perf.spec.ts` was added) ([e2e-edge.txt](test-reports/python-vercel/e2e-edge.txt)) |
| Phone 375×812 and tablet 768×1024 (Chrome emulation) | `tests/e2e/responsive.spec.ts` | PASS (part of the runs above) |
| Notebooks (local kernel) | `giast-tools\nb-venv\Scripts\python.exe tests/notebooks/test_notebooks.py` | PASS: 6/6 |
| First-load measurement | `tests/e2e/perf.spec.ts` | cold start to "Python ready" 4.5 s and 3.6 s in two runs; restart 2.5–3.5 s; 15.1 MB transferred ([python-load.json](test-reports/python-vercel/python-load.json)) |
| Firefox, Safari, real phones/tablets, Google Colab | | NOT TESTED |

`tests/python/runtime.test.ts` runs the real Pyodide 314.0.8 runtime and the GIAST turtle/harness: print, arithmetic and variables, for and terminating while loops, functions and parameters, `math` and `random`, turtle movement, polygons, fills, colours and pen width, `goto`/`setheading`, NameError, SyntaxError, IndentationError, TypeError, `input()`, output flood limit, unsupported turtle features, and all six Week 58-63 starters and solutions. `tests/python/controller.test.ts` covers the infinite-loop timeout, Stop, restart after termination, stale-worker messages and start failures with a fake worker, plus IndexedDB save/restore, the 100 KB limit, Python and Scratch storage kept apart, and `.py` validation (wrong extension, oversized, binary and non-UTF-8 files rejected). `tests/e2e/python.spec.ts` runs the real worker in the browser: Run/Stop/timeout recovery, error-line highlight, autosave and restore after reload, reset to starter, `.py` download and import (a non-`.py` file is rejected, a valid file asks before replacing), Ctrl+Enter and Tab in the editor, each of the six lessons, Scratch-only lessons never loading Pyodide, and no request carrying student code leaving the site.

Tests changed because Module 8 moved from Colab to Python Lab (each check is equal or stronger; none removed): `tests/curriculum/curriculum.test.ts`, `tests/curriculum/audit.test.ts`, `tests/e2e/activities.spec.ts`, `tests/e2e/helpers.ts`.

## Release 1.0.0 (MVP)

All results below come from runs made on 2026-12-10 in the build environment (Linux x86_64 container, Node 22.23.5, npm 10.9.9, Python 3.13.18, Google Chrome (system, headless), Docker 29.9.3 / Compose v5.7.1). Raw outputs are in [`test-reports/`](test-reports/).

## Commands

| Command | What it runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` over `src/` |
| `npm test` | Vitest: `tests/curriculum`, `tests/unit`, `tests/integration` (jsdom + fake-indexeddb). Also regenerates `docs/CURRICULUM_MAPPING.md`, `docs/CURRICULUM_AUDIT.md` and `tests/e2e/lessons.json` |
| `npm run audit:curriculum` | Only the curriculum audit |
| `npm run test:notebooks` | `tests/notebooks/test_notebooks.py`: executes all 6 notebooks with nbclient |
| `npm run build && npm run test:e2e` | Playwright against `vite preview` (port 4173) |
| `E2E_BASE_URL=http://localhost:8080 npx playwright test` | Playwright against the running Docker container |

Playwright uses system Google Chrome when `/usr/bin/google-chrome` exists (set `CHROME_PATH` to choose another binary). Downloading Playwright's own browsers was blocked in the build environment, so its bundled Chromium was not used.

## Results summary

| Suite | Result |
|---|---|
| TypeScript type check | **Pass** (0 errors) |
| Vitest (7 files) | **387 passed, 0 failed** ([vitest.txt](test-reports/vitest.txt)) |
| Curriculum audit | **26 of 26 checks passed** ([CURRICULUM_AUDIT.md](CURRICULUM_AUDIT.md)) |
| Notebooks (local kernel) | **6 of 6 passed** ([notebooks.txt](test-reports/notebooks.txt), [notebook-test-results.json](notebook-test-results.json)) |
| Playwright vs `vite preview` | **18 passed, 0 failed** ([e2e-preview.txt](test-reports/e2e-preview.txt)) |
| Playwright vs Docker container | **18 passed, 0 failed** ([e2e-docker.txt](test-reports/e2e-docker.txt)) |
| Docker build / run / health / HTTP checks | **Pass** with the build workaround described below ([docker-http-checks.txt](test-reports/docker-http-checks.txt)) |

## What the tests cover

### Curriculum (`tests/curriculum`)
- Exactly 2 courses, 15 modules (6 + 9), 108 lessons (39 + 69); weeks numbered 1..N without gaps; module week ranges tile each course; module sizes match the PDFs (LB 6,6,7,6,6,8; YI 6,10,9,9,9,7,7,6,6); unique ids and URLs in the required form; prev/next across module boundaries; a week under the wrong module is not found.
- Every one of the 108 lessons has hook, objectives, explanation, vocabulary with meanings, guided steps, hands-on, challenge with criteria, debug, check, extension, expected output and a PDF page.
- Approved changes: LB Weeks 7-12 use the Scratch 3.0 editor and no student-facing text mentions ScratchJr; YI platform sequence by week range; no Python/Colab practice before Week 58 (Python may be mentioned as a future goal in Week 1 and Week 57); Weeks 29-30 are Scratch Pen with an approved-change note; Weeks 58-63 each open a distinct notebook that exists; AI-literacy weeks contain no external links.
- Every referenced starter `.sb3` exists.
- Every activity in every lesson is valid: answers within options, no duplicate options or items, a single correct fix for find-the-error, fill-in answers present in the word bank, logic-grid solutions are permutations, rule-builder items have every feature and at least one feature separates the two labels, and **every grid-rover puzzle is solvable within its step limit** (breadth-first search).
- Audit: every PDF week page has a lesson and vice versa, PDF page numbers match, titles unchanged except where an approved change requires it (only LB Week 7 "Meet ScratchJr" → "Meet Scratch"), objective counts match the PDF.

### Unit (`tests/unit`)
- Grid rover (goal, wall crash, edge crash, repeat, shortest path with and without collectables), turtle geometry and polygon/star checks, deterministic shuffling that never returns the answer order.
- AI classifier: full fruit training set 100% accurate; narrow training set fails on unseen colours; the dolphin is called a fish until whale and seal are added; pet Dataset A misclassifies every black cat while Dataset B is 100% fair; confidence bounds; empty training data.
- Simulation models: determinism, particles stay in bounds, ecosystem keeps all species alive with defaults and shows boom-and-bust without foxes, evaporation rises with temperature, orbit crash/escape/stable, bounce peaks decrease until rest, launch distance grows with speed, telemetry cleaning and averages.
- Colab link builder (valid/invalid GitHub paths and notebook names).
- IndexedDB (fake-indexeddb): save/restore/list/delete projects byte-for-byte, key/value, clear all, lesson completion state.
- `.sb3` validation: a real starter is accepted; wrong extension, empty, not a ZIP, damaged ZIP, missing project.json, invalid JSON, no targets, no Stage, Scratch 2 version and >50 MB are rejected with the expected message.

### Integration (`tests/integration`, React Testing Library)
- Home, course, module, lesson (all sections, breadcrumbs, prev/next/back), not-found, source (AGPL table), privacy, My Work (lists a saved project, clear-all with confirmation).
- **All 108 lesson pages render** with their title and at least 3 activities.
- Interactions: multiple choice (wrong → right, saved), ordering with keyboard buttons, find-the-error, grid rover run to the goal, rule builder perfect rule, classifier train/test, planner saves text, checklist completion.
- Every activity used in the curriculum mounts without error.

### Notebooks (`tests/notebooks`)
Each notebook is validated with nbformat, checked for the required sections (goal, starter, expected output, practice, challenge, debugging) and executed top to bottom. Errors are allowed only in cells tagged `raises-exception` (the deliberate debugging cells), and such cells must actually raise. At least one cell must output an SVG drawing. Week 63's `saveSVG` cell must emit the browser download script containing the SVG.

Environment: Python 3.13.18, ColabTurtlePlus 2.2.1, nbclient 0.11.0, nbformat 5.11.1, ipykernel 7.4.0, **local Jupyter kernel, not Google Colab.** The notebooks' `!pip install ColabTurtlePlus==2.2.1` cell ran against the locally installed package.

### Browser (`tests/e2e`, Playwright + Chrome)
- `routes.spec.ts`: 108 lesson URLs return 200 on a direct request; all 108 render in the browser with their title, activities and required section ids, with no console errors or failed requests; static pages and not-found; in-app navigation; notebook files served as valid nbformat 4; licence files and the source ZIP served.
- `scratch.spec.ts` – the full Scratch workflow in the real editor: open workspace → starter loaded → run and stop → change the project → autosave shows "Saved" → reload → "Welcome back" and the change is restored → download `.sb3` (valid ZIP) → import a `.txt` (error) and a broken `.sb3` (error), project unchanged → import a valid file, Cancel keeps the project, Replace loads it → re-import the exported file (round trip restores the change) → new project → delete saved copy → reload shows the starter again → Save now → My Work lists it → Clear all removes it. No console errors.
- `scratch.spec.ts` – all 40 starter projects load in the real scratch-vm, run the green flag, and re-export.
- `activities.spec.ts`: grid rover feedback; multiple-choice answer survives reload; simulation canvas changes after Start; Week 58 offers the notebook download and a Colab link; skip link and focus; **no request leaves the site** on the main pages and when the Scratch editor opens.

### Docker
1. `docker build` of the multi-stage `Dockerfile` – **succeeded** (image 280 MB) using `--network host --secret id=npm_ca,src=<sandbox proxy CA>`; see "Limitations" below.
2. `docker compose up -d --no-build` – container started, health check **healthy**.
3. HTTP checks against http://localhost:8080 ([docker-http-checks.txt](test-reports/docker-http-checks.txt)): `/healthz` 200; deep lesson links 200; `/source` and `/source/` 200 (app page); missing asset 404; `/.env` and `/.git/config` 404; notebook served as `application/x-ipynb+json`; starter as `application/x.scratch.sb3`; source ZIP and licence files 200; CSP and other security headers present; hashed bundles cached for a year.
4. The full Playwright suite against the container: 18/18 passed (this also proves the editor works under the Content Security Policy).

Bugs found by these runs and fixed before release: an activity could lose a student's first input if it was made before saved state finished loading, and pending saves were dropped when leaving a lesson within 0.3 s (`usePersistentState`); Nginx failed to start where IPv6 is unavailable; `/source` was redirected to a 404 by Nginx; the curriculum audit found a remaining "ScratchJr" in Logic Bloom Week 6's "Coming next" text.

## Known test limitations

- Only desktop Google Chrome was tested. Firefox, Safari, Edge and mobile/tablet browsers were not.
- Notebooks were executed locally, not in Google Colab.
- `docker compose up -d --build` (building inside Compose) failed in this environment because the sandbox's TLS-inspecting proxy blocks npm inside the build container; the identical Dockerfile was built with `docker build --network host --secret ...` instead. It was not verified on an ordinary server.
- The Scratch media library (external Scratch Foundation CDN), hardware/online Scratch extensions, audio output and touch input were not tested.
- Playwright checks that grid-rover feedback appears; solving every grid puzzle is verified by the BFS unit test, not by clicking in the browser.
- No visual-regression, accessibility-audit tool (axe), performance or load tests were run. Keyboard access was checked for the skip link and the ordering activity only.
