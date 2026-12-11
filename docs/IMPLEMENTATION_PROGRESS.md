# Implementation progress (live log)

Status: **MVP complete** (2026-12-10). Workspace: `/home/user/giast-codelab`. Durable copies: `/mnt/project-files/giast-codelab/` (this file and `GIAST_CODELAB_MVP.zip`).

## Completed
1. Workspace inspected (empty at start; no prior code). Tools: Node 22.23.5, npm 10.9.9, Python 3.13.18, Docker 29.9.3 (daemon started manually), system Google Chrome.
2. Curriculum extracted from both PDFs (`scripts/extract_cols.py`, `scripts/parse_weeks.py` → `content/source/*.pdf-extract.json`): 39 + 69 week pages, every labelled field found.
3. Curriculum data for all 108 weeks (`content/logic-bloom/m1..m6`, `content/young-innovators/m1..m9`, `content/courses.ts`), merged by `src/courses/index.ts`.
4. App: routes, layout, home/courses/course/module/lesson/My Work/Privacy/About/Source/404 pages, progress tracking, accessibility features.
5. Activity engine: 26 types (`src/activities`), 7 simulations (`src/simulations`), AI classifier + rule builder, engineering tools.
6. Scratch: `@scratch/scratch-gui@16.0.1` standalone build copied/patched by `scripts/copy-scratch-gui.mjs`, iframe host (`public/scratch/*`), bridge and panel (`src/scratch`), IndexedDB autosave/restore, `.sb3` import (validated) and export, delete, new, reset.
7. 40 starter projects (`scripts/build-starter-projects.mjs`, original art).
8. 6 notebooks (`scripts/build_notebooks.py`).
9. Licensing: `LICENSE` (AGPL-3.0), `LICENSE-GIAST.md`, `docs/THIRD_PARTY_NOTICES.md`, `docs/LICENSE_INVENTORY.md` + `public/licenses/inventory.json` (`scripts/license-inventory.mjs`), `docs/sbom.cyclonedx.json` (`npm sbom`), source archive (`scripts/make-source-archive.mjs`), `/source` page.
10. Docker: `Dockerfile`, `docker-compose.yml`, `docker/nginx.conf`, `docker/security-headers.conf`, `.dockerignore`, `.env.example`.
11. Tests: Vitest (curriculum, unit, integration), notebook runner, Playwright e2e. All passing (see `docs/TESTING.md`).
12. Docs: README, architecture, CURRICULUM_MAPPING, CURRICULUM_AUDIT, TESTING, DEPLOYMENT, THIRD_PARTY_NOTICES, KNOWN_LIMITATIONS, RELEASE_NOTES.

## Bugs found by testing and fixed
- `usePersistentState`: early input overwritten by the stored value; pending save lost on unmount.
- Nginx: IPv6 listen failed where IPv6 is unavailable; `/source` redirected into the `source/` folder (404).
- LB Week 6 "Coming next" text still named ScratchJr.
- Notebook text for `saveSVG` (ColabTurtlePlus 2.2.1 downloads through the browser, it does not write a file).

## Key commands executed
- `npm ci`, `npm run build`, `npm run typecheck`, `npx vitest run`, `python3 tests/notebooks/test_notebooks.py`, `npx playwright test`, `E2E_BASE_URL=http://localhost:8080 npx playwright test`
- `sudo dockerd`, `docker build --network host --secret id=npm_ca,src=/root/.ccr/ca-bundle.crt -t giast-codelab:latest .`, `docker compose up -d --no-build`

## Blockers (external)
- `docker compose up -d --build` cannot fetch npm packages inside the build in this sandbox (TLS-inspecting proxy); worked around with `docker build --network host --secret ...`.
- Google Colab cannot be used from the sandbox; notebooks tested with a local kernel only.
- Playwright browser download blocked; system Chrome used.

## Remaining (not required for the MVP)
- Teacher review of lesson content; legal review items (`docs/THIRD_PARTY_NOTICES.md` §6); cross-browser testing; optional per-course code splitting.

---

# Phase 2: Python Lab, GIAST branding, Vercel (live log, 2026-12-10, Windows PC)

Workspace: `C:\Users\guddu\Codes\Giast Codelab` (not a git repository). Tools: portable Node 22.24.0 (`C:\Users\guddu\Codes\giast-tools\node-v22.24.0-win-x64`, system Node 23 is outside `engines`), npm 10, Python 3.13 (system), Chrome and Edge (system). Logs: `C:\Users\guddu\Codes\giast-tools\logs-py-*`, `logs-e2e-*`, `logs-final-*`, `logs-vercel-*`.

## Completed
1. Audit before editing: typecheck PASS, Vitest 387/387 PASS (baseline logs). Backup `C:\Users\guddu\Codes\giast-backups\codelab-before-python-20261210-2235.tar.gz` taken before any change.
2. Runtime: Pyodide 314.0.8 pinned, copied to `public/pyodide/314.0.8/` by `scripts/copy-pyodide.mjs` (with SHA-256 `VERSION.json`); module Web Worker with network APIs removed; controller with timeout, stop, restart.
3. Browser turtle (`src/python/py/turtle.py`), harness with friendly tracebacks, canvas renderer with validation, PNG/SVG export.
4. Python Lab UI (`src/python/*`), `/python-lab` page, My work integration, `.py` import/export, IndexedDB autosave.
5. Curriculum: Young Innovators Weeks 58-63 use Python Lab with their own starters/solutions (`content/young-innovators/python-starters.ts`, `m8-python.ts`); Logic Bloom and Weeks 26-34 unchanged; notebooks kept as optional Colab download.
6. Branding: supplied logo stored unchanged (`public/brand/giast-logo-original.jpg`); derived PNG/WebP/favicons/manifest/OG image made by `scripts/make-brand-assets.py` (crop/resize only).
7. Vercel: `vercel.json`, `.vercelignore`, `engines.node`; CLI login (interactive device login by the owner); project `giast-codelab` created and linked. Deployment waits for the owner's approval because Vercel makes a project's first deployment a production deployment.
8. Tests added: `tests/python/runtime.test.ts`, `tests/python/controller.test.ts`, `tests/e2e/python.spec.ts`, `tests/e2e/responsive.spec.ts`, `tests/e2e/perf.spec.ts`. Existing tests updated only where Module 8 changed from Colab to Python Lab (equal or stronger checks; none removed).
9. Docs: `docs/PYTHON_LAB.md`, `docs/VERCEL_DEPLOYMENT.md`, `docs/PRIVACY_AND_SECURITY.md`, `CHANGELOG.md`, updates to README, architecture, KNOWN_LIMITATIONS, TESTING, THIRD_PARTY_NOTICES, SBOM/licence inventory, `FINAL_AUDIT_AND_DEPLOYMENT.md`.

## Bugs found by testing and fixed
- Error-line highlight disappeared when CodeMirror re-rendered: moved to a StateField decoration.
- Turtle position printed `-0.00`: Vec2D repr normalises negative zero.
- Phone viewport overflowed horizontally (canvas 625 px): grid uses `minmax(0, 1fr)`, workspace `min-width: 0`.
- `vitest.setup.ts` crashed in the Node environment used by the real-Pyodide tests: canvas stub guarded.
- `lessons.json` mixed `.py` and `.sb3` starters: Python starters moved to `pythonStarter`.

10. Final regression on this PC: typecheck PASS, Vitest 454/454, build PASS, Playwright Chrome 36/36, Edge 35/35, notebooks 6/6.
11. Release ZIP `C:\Users\guddu\Codes\GIAST_CODELAB_PYTHON_VERCEL_RELEASE.zip` checked from a clean extraction: `npm ci`, build, typecheck, Vitest 454/454 all PASS.
12. Owner approved the first deployment; deployed to https://giast-codelab.vercel.app (production). Full Playwright suite against the live site: 36/36 PASS. Details: `FINAL_AUDIT_AND_DEPLOYMENT.md`.

## Blockers (external)
- `codelab.giast.xyz`: `giast.xyz` has no DNS (NXDOMAIN on 2026-12-10); custom domain cannot be attached until the domain is registered/active, and any DNS change needs the owner's approval.

## Phase 3: GIAST Foundation Program (v1.2.0), 2026-12-11, Windows PC

1. Read IMPLEMENTATION_PROGRESS.md and FINAL_AUDIT_AND_DEPLOYMENT.md; backup `giast-backups/codelab-before-foundation-20261211-0009.tar.gz`; baseline typecheck PASS and vitest 454/454.
2. Extracted the 64 weekly sessions of `Foundation_Program_Presentation.pdf` (`scripts/extract_foundation.py` → `content/source/foundation.pdf-extract.json`, pages 9–75).
3. Python Lab: `input()` (shared SharedArrayBuffer mode with COOP/COEP credentialless headers, replay mode elsewhere) and the CodeLab Browser GUI (`src/python/py/tkinter/`, `GuiWindow.tsx`).
4. Seven activities (`src/activities/foundation.tsx`) with pure logic in `src/tools/localFiles.ts`.
5. 64 lessons in `content/foundation/grade-1..4.ts`; course metadata (grades, months, facts) in `content/courses.ts`; `foundationLesson()` in `src/courses/index.ts`.
6. Pages: session plan (`src/lessons/SessionPlan.tsx`), Grade/Month labels and grouping, visible adaptation notes, home/nav/about/privacy/Python Lab/My work text, CSS.
7. Tests and docs (see docs/TESTING.md, docs/FOUNDATION_PROGRAM.md, FINAL_FOUNDATION_RELEASE_AUDIT.md).
8. Vercel Preview deployed (production unchanged, awaiting the owner's approval). Release ZIP `GIAST_CODELAB_FOUNDATION_PROGRAM_RELEASE.zip`.
