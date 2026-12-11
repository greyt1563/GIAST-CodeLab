# Release notes

## 1.3.0 – 2026-12-11

- **GIAST NextGen Coders Lab — Advanced Program** (ages 13–14): 96 weekly lessons in 4 modules (advanced Python, web development, app development and product thinking, data/AI and an independent capstone), each with the PDF session plan.
- **Web Lab**: build web pages and apps with HTML, CSS and JavaScript in a safe, sandboxed preview with no internet; a labelled mock API stands in for real services.
- Machine-learning activities (k-NN, thresholds, line fitting) and a capstone planner saved in the browser with export and import.
- Full list: `CHANGELOG.md`. Limits: `docs/KNOWN_LIMITATIONS.md`.

## 1.1.0 – 2026-12-10

- **Python Lab**: real Python (CPython 3.14 via Pyodide 314.0.8) runs in the student's browser, with a code editor, a browser `turtle` module, run/stop/time limit, friendly error messages, autosave and `.py` download/import. No Python code is sent to any server.
- Young Innovators Weeks 58-63 now use Python Lab inside the lesson; the Colab notebooks remain as an optional download.
- Official GIAST logo and name across the site, favicons and sharing image.
- Ready for Vercel static hosting (`vercel.json`, see `docs/VERCEL_DEPLOYMENT.md`).
- Full list: `CHANGELOG.md`. Limits: `docs/KNOWN_LIMITATIONS.md`.

## 1.0.0 (MVP) – 2026-12-10

First release of Giast CodeLab.

### Curriculum
- Logic Bloom: 6 modules, 39 weekly lessons. Weeks 1-6 on-screen logic activities; Scratch 3.0 from Week 7 (approved change: replaces ScratchJr).
- Young Innovators: 9 modules, 69 weekly lessons, following the approved platform sequence (Scratch, Scratch Pen, simulations, AI literacy, engineering, Python in Google Colab from Week 58, capstone). Python Turtle weeks 29-30 use Scratch Pen (approved change).
- Every lesson has hook, objectives, explanation, vocabulary, guided demo, hands-on activity, environment, challenge, debugging, check, extension, expected output, teacher notes and the source PDF page.

### Application
- Home, course, module, lesson, My Work, Privacy, About, Source code and Not found pages; deep links for every lesson.
- 26 reusable activity types, 7 simulations, offline AI classifier and rule builder, 7 engineering/project tools.
- Real Scratch 3.0 editor (`@scratch/scratch-gui` 16.0.1) with 40 original starter projects; IndexedDB autosave and restore; run/stop; reset to starter; new project; validated `.sb3` import with confirmation; `.sb3` export; delete saved copy; full-screen mode.
- Six Python notebooks for Weeks 58-63 (ColabTurtlePlus 2.2.1), downloadable, with Colab instructions and optional direct Colab links.
- Progress tracking per lesson in the browser; My Work page with storage estimate, persistence request and clear-all.
- No login, no backend, no analytics, no adverts.

### Operations
- Multi-stage Docker image (Node 22 build → Nginx 1.29) with `/healthz`, SPA fallback, security headers and a read-only container in `docker-compose.yml`.
- AGPL-3.0 source offer at `/source` with a generated source archive and licence inventory; CycloneDX SBOM.

### Tests
- Vitest (curriculum, unit, integration), notebook execution (local kernel), Playwright browser tests (all 108 URLs, Scratch workflow, starter projects). Results: `docs/TESTING.md`.
