# Test report: GIAST NextGen Coders Lab Advanced Program (release 1.3.0)

Date: 2026-12-11. Environment: Windows 11, portable Node 22.24.0, npm 10, Google Chrome (system install), local CPython 3.12 for program checks, notebook venv for the notebook suite. Raw logs: [`test-reports/advanced/`](test-reports/advanced/).

## Results

| Suite | Command | Result |
|---|---|---|
| Baseline before any change | `npx tsc --noEmit -p .`, `npx vitest run` | PASS: 0 errors; 830/830 ([baseline-vitest.txt](test-reports/advanced/baseline-vitest.txt)) |
| TypeScript | `npx tsc --noEmit -p .` | PASS, exit 0 ([final-typecheck.txt](test-reports/advanced/final-typecheck.txt)) |
| Vitest, 17 files (unit, curriculum, integration, real Pyodide in Node) | `npx vitest run` | PASS: 1,238 passed, 0 failed ([final-vitest.txt](test-reports/advanced/final-vitest.txt)) |
| Production build (includes licence inventory and source archive) | `npm run build` | PASS, exit 0; source archive 580 files, checked to contain no `.vercel/` or `.env.local` ([final-build.txt](test-reports/advanced/final-build.txt)) |
| Playwright, Chrome, `vite preview`, all specs for all 4 courses | `CHROME_PATH=...chrome.exe npx playwright test --trace off` | PASS: 66 passed, 0 failed ([final-e2e.txt](test-reports/advanced/final-e2e.txt)) |
| Notebooks (local kernel) | `giast-tools\nb-venv\Scripts\python.exe tests/notebooks/test_notebooks.py` | PASS (unchanged notebooks; `docs/notebook-test-results.json`) |
| Lint | — | NOT RUN: the project has no lint script or ESLint config; TypeScript strict mode is the static check |
| Vercel Preview | `vercel deploy` (preview) | Deployed, READY (behind Vercel Authentication, not browser-tested) |
| Vercel Production (approved by the user) | `vercel deploy --prod` | READY at https://giast-codelab.vercel.app (deployment giast-codelab-7ncjesy3p) |
| Playwright against the live site | `E2E_BASE_URL=https://giast-codelab.vercel.app npx playwright test` | 62/66 in the full run ([live-e2e.txt](test-reports/advanced/live-e2e.txt)); the 4 failures were 2-minute test time limits on page-by-page loops over the internet. Rerun of those tests with `--timeout 600000`: 6/6 passed ([live-e2e-rerun.txt](test-reports/advanced/live-e2e-rerun.txt)) |
| Edge, Firefox, Safari, real phones/tablets | | NOT TESTED (phone width checked with Chrome at 375 px) |

## New tests

- `tests/curriculum/advanced.test.ts` (11): 4 modules × 6 months = 96 weeks; titles, session types, required parts, time plans and rubrics match the PDF; stable ids and URLs; prev/next across module boundaries; environment counts; ML activity types; Web Lab projects use no external resources, no key-like strings, no `eval`/`document.write`/`new Function`, no analytics; starter files on disk equal the lesson data; Python is standard-library only; Module 4 sample data is labelled. Writes `docs/ADVANCED_PROGRAM_CURRICULUM_MAP.md`.
- `tests/unit/advanced.test.ts` (16): confusion matrix, k-NN, least squares/MSE, CRC-32, ZIP writer read-back, capstone plan sanitize/JSON/Markdown round trip and corrupt-data handling, file-language detection, mock API base.
- `tests/python/advanced-starters.test.ts` (93): every one of the 46 Python Lab weeks' starter and solution programs runs in real Pyodide and prints its expected output.
- `tests/e2e/advanced.spec.ts` (14): all 96 lessons render (deep link and refresh); navigation home → course → module → lesson, back/forward, prev/next across modules; Web Lab runs a lesson project and the preview is isolated (opaque origin, no access to the parent page or cookies, no network, mock API answers, CSP `connect-src 'none'`); page saved data survives Run and reload and can be cleared; every Web Lab starter and solution loads in the real sandbox without errors (two starters are intentionally broken debugging exercises and must show their expected error); Week 90 AI predictor and Week 94 capstone app work end to end (valid input gives a result with “Why this result?”, invalid input gives a validation message); Python Lab runs a Module 4 data program; threshold lab; capstone planner saves and exports; lessons and Web Lab fit a 375 px phone screen.

## Existing tests changed, and why (no assertion removed or loosened)

- `tests/curriculum/curriculum.test.ts`: 4 courses, 23 modules, 268 lessons (was 3 / 172); Advanced URLs added to the URL pattern; the “no Python before Week 58” rule stays Young Innovators only.
- `tests/curriculum/audit.test.ts`: the PDF audit of the original courses is limited to those courses (the Advanced audit is `advanced.test.ts`).
- `tests/e2e/routes.spec.ts`: 268 lesson URLs (was 172), with an Advanced count of 96.
- `vite.config.ts` test option `css`: now processes the Web Lab project CSS (it was `false`, which made imported CSS files empty in tests and hid real differences between starter and solution).

## Bugs found by the tests and fixed

1. **Web Lab preview never started in a real browser**: the sandbox runner page had literal closing script tags inside strings in its own inline script, which ended the script early. Found by the first Playwright run; unit tests in jsdom could not see it.
2. **Week 90 solution**: `main.js` declared `LABELS`, already declared by `server.js` in the same page (classic scripts share one global scope). Renamed.
3. **Phone overflow**: find-the-bug activities with long code lines made lesson pages wider than a 375 px screen; code lines now wrap (affects all courses).
4. **Missing linked file** (Week 36 debugging checkpoint links `styles.css` on purpose): the browser tried to fetch it and logged a CSP violation. The runner now reports “Could not load styles.css (link)” itself, without a request.
5. Week 68 password hashing: Pyodide has no `hashlib.pbkdf2_hmac`; the solution uses it when present and an equivalent `hmac` loop otherwise (checked equal).
