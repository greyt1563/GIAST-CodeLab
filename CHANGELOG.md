# Changelog

## 1.3.0 — GIAST NextGen Coders Lab Advanced Program (11 December 2026)

### Added
- **Advanced Program** (`/courses/advanced`): a fourth course for ages 13–14, 96 weekly lessons in 4 modules × 6 months (Python → Web → Apps → AI), built from *GIAST NextGen Coders Lab Advanced Program Age 13 -14.pdf*. Stable URLs `/courses/advanced/modules/<module>/week-NN`; every lesson shows the PDF session plan (class, project, revision or assessment, with rubrics), its PDF page and a time plan.
- **Web Lab** (`/web-lab` and in 47 lessons): multi-file HTML/CSS/JavaScript editor with live preview in a sandboxed iframe (opaque origin, own CSP, no network), console with file and line numbers, phone/tablet preview widths, autosave, per-lesson page storage, `.zip` download and file import. A labelled mock API (`https://api.example.com`) and a simulated server (`codelab.mockServer`) replace live services.
- 46 Python Lab weeks with starter and solution programs (92 programs, all executed in tests), including Module 4 data and machine-learning programs written in standard-library Python (k-NN, k-means, decision tree, linear regression, metrics, model saving as JSON).
- New activities: capstone planner (browser-local, Markdown/JSON export and JSON import), threshold lab (confusion matrix, precision, recall), k-NN lab and line-fit lab.
- Docs: `docs/ADVANCED_PROGRAM_IMPLEMENTATION.md`, `docs/ADVANCED_PROGRAM_CURRICULUM_MAP.md`, `docs/TEST_REPORT_ADVANCED_PROGRAM.md`.
- Dependencies: `@codemirror/lang-html`, `@codemirror/lang-css`, `@codemirror/lang-javascript` (MIT) for the Web Lab editor.

### Fixed
- Find-the-bug activities with long code lines no longer make lesson pages wider than a phone screen (code lines now wrap).
- Web Lab: the preview runner now starts in real browsers (its inline script was ended early by closing tags inside strings), and a linked file that does not exist is reported in the Console without a network request.

### Tests
- New: `tests/curriculum/advanced.test.ts`, `tests/unit/advanced.test.ts`, `tests/python/advanced-starters.test.ts`, `tests/e2e/advanced.spec.ts`. Updated course/lesson counts in `curriculum.test.ts`, `audit.test.ts` and `routes.spec.ts` (see `docs/ADVANCED_PROGRAM_IMPLEMENTATION.md`).

## Unreleased — Python Lab: conditional Turtle panel and larger Output (11 December 2026)

### Changed
- The Turtle drawing panel is shown only when the running program uses turtle (detected by the harness through Python's import system, not by searching the code). Ordinary programs show no canvas and no toggle.
- Turtle programs get a **Show Turtle drawing** / **Hide Turtle drawing** toggle; the panel is collapsed by default and keeps its drawing when hidden. Running a non-turtle program removes the toggle and panel.
- Output is much larger: it fills the column beside the editor on desktop (at least 360 px, was at most 240 px), stays at least 360 px when the drawing is open, and is at least 300 px or 45% of the screen on phones and tablets, with its own scroll bar.
- The lesson setting `turtle` no longer has an effect (kept for compatibility).
- Protocol: new worker message `turtle-used`; run results may carry `turtle: true`.

### Tests
- New: "Turtle detection" runtime tests, `tests/python/workspace-turtle.test.tsx`, controller `turtle-used` test, two Python Lab E2E tests; the phone/tablet E2E test now opens the drawing with the toggle and checks the stacked layout. The Weeks 58–63 runtime test now also requires `turtle: true`.

## 1.2.0 — GIAST Foundation Program (11 December 2026)

### Added
- **GIAST Foundation Program** (`/courses/foundation`): a third course for ages 10–12, 64 weekly lessons in 4 Grades and 16 Months, built from *Foundation_Program_Presentation.pdf* (pages 9–75). Grade and month navigation, stable URLs `/courses/foundation/modules/<grade>/week-NN`.
- Foundation lesson pages show the PDF **class session plan** (session type, objective/goal/focus, concepts, live coding with expected output, guided practice, build/test/present, revision, practice problems, coding challenges, theory review, practical test, quiz, rubric, assignment, learning outcome, final submission), a suggested **120-minute split** per session type, the PDF page, and a visible **browser-adaptation** note where CodeLab differs from the PDF.
- 59 Python Lab lessons with starter and solution programs (118 programs, all executed in tests), example answers for `input()`.
- **Python Lab `input()`**: answer box under the output; "shared" mode via `SharedArrayBuffer` when the page is cross-origin isolated, "replay" mode elsewhere (re-run with answers, fixed random seed, no duplicated output). Waiting time does not count toward the 5-second limit.
- **CodeLab Browser GUI (Tkinter-style compatibility)**: `import tkinter` draws a window in the page (Label, Button, Entry, Text, Listbox, Frame, LabelFrame, Canvas, variables, pack/grid/place, key and click bindings, `after` timers, `messagebox.showinfo/warning/error`). Anything outside the subset raises a clear `TclError`.
- Week 53 **Snake** game playable with the keyboard (arrows, Space to pause, R to restart).
- 7 activity types: binary bits, code escape room, self-assessment rubric (practice only), Git simulation, internet connection check (same-origin `/connectivity.txt`, labelled practice simulation), image lab (JPG→PNG and cartoonifier on a canvas, no upload), duplicate finder (SHA-256, report, never deletes).
- Docs: `docs/FOUNDATION_PROGRAM.md`, `docs/FOUNDATION_CURRICULUM_MAPPING.md` (generated), `FINAL_FOUNDATION_RELEASE_AUDIT.md`; Python Lab, privacy, architecture, limitations and README updated.
- Tests: `tests/curriculum/foundation.test.ts`, `tests/python/foundation-starters.test.ts`, `tests/unit/localFiles.test.ts`, `tests/e2e/foundation.spec.ts`, new runtime tests for `input()` and the GUI, Foundation page tests.

### Changed
- Security headers add `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: credentialless` (Vercel, Docker, Vite dev/preview) so `input()` can use shared memory.
- `input()` no longer raises an error; the runtime test for it was updated to the new behaviour.
- Home, About, Privacy, Python Lab, My work, header and footer mention three courses; course and module pages say "Grade" and group weeks by month for the Foundation Program; the Scratch and Python download names use the course name.
- Python Lab: `turtle` pane can be hidden per lesson; downloads can use the PDF file name (e.g. `my_name.py`); a closed GUI window shows a "window is closed" message; Python Lab start failures (no Worker support) are reported instead of crashing the page.
- Curriculum tests count 3 courses and 172 lessons; the Logic Bloom / Young Innovators audit is limited to those two courses, which are unchanged.
- Version 1.2.0. No dependencies were added or changed.

### Unchanged
- Logic Bloom (39 lessons) and Young Innovators (69 lessons): ids, URLs, content, Scratch starters, notebooks and stored project keys.


## 1.1.0 — Python Lab, GIAST branding and Vercel (10 December 2026)

### Added
- **Python Lab**: a Python editor and runner that runs real CPython 3.14 in the browser (Pyodide 314.0.8, self-hosted, in a module Web Worker). Run / Stop / Reset to starter / Restart Python, 5-second time limit (worker terminated and recreated), 50,000-character output limit, streaming output, real tracebacks trimmed to the student's lines with child-friendly explanations and the error line highlighted. CodeMirror 6 editor with Python highlighting and line numbers; Ctrl/Cmd+Enter runs (editor focus only); Tab indents; full-screen mode; copy code.
- **Browser turtle** (`import turtle`): original module with the standard turtle API (movement, headings, circles, fills, colours, pen size, dots, text, stamps, shapes, speed, clear/reset, Screen, functional API, done/mainloop). Canvas with grid, animation by speed, skip animation, PNG and SVG export. Unsupported features (events, timers, dialogs, bgpic, custom shapes, undo) raise clear errors.
- Python code autosave in IndexedDB (`kv` key `python:code:<slot>`, separate from Scratch projects), restore after reload, `.py` download, validated `.py` import with confirmation, Python programs on **My work**.
- Young Innovators Weeks 58–63 now open Python Lab inside the lesson with their own runnable starter and a revealable solution (`content/young-innovators/python-starters.ts`). Week 62 starter has a seeded bug; Week 63 uses the PDF's milestone rubric and exports PNG/SVG instead of `.eps`.
- `/python-lab` playground page and "Python Lab" in the main navigation (optional; not part of Logic Bloom).
- Official GIAST logo in the header, home page, loading screen, footer, 404, source page and Python Lab; favicon set, web app manifest, Open Graph/Twitter metadata (`public/brand/`, `scripts/make-brand-assets.py`).
- Vercel hosting: `vercel.json` (build settings, SPA rewrite that never touches static files, caching, security headers/CSP), `.vercelignore`, `engines.node = 22.x`.
- Docs: `docs/PYTHON_LAB.md`, `docs/VERCEL_DEPLOYMENT.md`, `docs/PRIVACY_AND_SECURITY.md`, `public/brand/README.md`, `FINAL_AUDIT_AND_DEPLOYMENT.md`.
- Tests: `tests/python/runtime.test.ts` (real Pyodide), `tests/python/controller.test.ts`, `tests/e2e/python.spec.ts`, `tests/e2e/responsive.spec.ts`, `tests/e2e/perf.spec.ts`.

### Changed
- Product name shown as **GIAST CodeLab**; organisation shown as **GIAST — Global Institute for Advanced Science and Technology**.
- Module 8 content file renamed `m8-python-colab.ts` → `m8-python.ts`; lesson platform `python-colab` → `python`. Guided steps use plain `import turtle`. The Colab notebooks are kept as an optional download.
- `npm run dev`/`build` also copy the Pyodide runtime (`npm run pyodide:copy`) into `public/pyodide/<version>/`.
- Docker: Nginx serves `/pyodide/` with correct `.mjs`/`.wasm` types and immutable caching; CSP adds `'wasm-unsafe-eval'`.
- Curriculum tests check the Python Lab environment for Weeks 58–63 (own starter/solution, notebooks still present) and that Logic Bloom has no Python.

### Unchanged
- All 108 lessons and 15 modules, the Logic Bloom sequence, Young Innovators Weeks 26–34 (Scratch Pen), the 40 Scratch starter projects and Scratch workflows, the 6 notebooks, the AGPL source offer.
