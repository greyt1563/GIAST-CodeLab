# GIAST CodeLab

Browser-based coding practice for the four GIAST courses: weekly lessons with guided activities, the Scratch 3.0 editor, an in-browser Python lab and a sandboxed web lab. Everything runs in the student's browser, with no accounts and no server-side data.

**Live deployment:** https://giast-codelab.vercel.app/

## Overview

GIAST CodeLab is built by **GIAST (Global Institute for Advanced Science and Technology)** for its students, aged 7 to 14, and for the teachers and parents who support them. Each week of each course has its own lesson page with explanations, guided steps and hands-on activities. From the right week onwards, a lesson opens one of three practice environments:

- the real **Scratch 3.0** editor, embedded in the lesson;
- **Python Lab**, a Python editor that runs real CPython in the browser;
- **Web Lab**, a sandboxed HTML/CSS/JavaScript editor with a live preview.

There is no login, no backend, no database and no tracking. Students' work is saved only in their own browser (IndexedDB), and they can download and re-import their Scratch projects (`.sb3`), Python programs (`.py`) and web projects (`.zip`).

The site is a static single-page application: the build produces plain files that any static host can serve (Vercel is used for the live site; a Docker/Nginx image is also provided).

## Courses

| Course | Age | Weeks | Structure | Platforms |
|---|---|---|---|---|
| Logic Bloom | 7 | 39 | 6 modules | On-screen logic activities (Weeks 1-6), Scratch 3.0 from Week 7 |
| Young Innovators | 8-9 | 69 | 9 modules | Logic (1-6), Scratch (7-25), Scratch Pen (26-34), simulations (35-43), AI literacy (44-50), engineering (51-57), Python Lab (58-63), capstone in Scratch (64-69) |
| GIAST Foundation Program | 10-12 | 64 | 4 grades | Computer basics (1-2), Python in Python Lab (3-64), including `input()`, OOP, a Git simulation, a Tkinter-style browser GUI and file tools |
| GIAST NextGen Coders Lab, Advanced Program | 13-14 | 96 | 4 modules | Advanced Python (1-24), web development in Web Lab with a labelled mock API (25-48), app development and product thinking (49-72), data, machine learning, responsible AI and a capstone (73-96) |

In total: 4 courses and 268 weekly lessons. Week-by-week mappings to the GIAST curriculum documents are in [`docs/CURRICULUM_MAPPING.md`](docs/CURRICULUM_MAPPING.md), [`docs/FOUNDATION_CURRICULUM_MAPPING.md`](docs/FOUNDATION_CURRICULUM_MAPPING.md) and [`docs/ADVANCED_PROGRAM_CURRICULUM_MAP.md`](docs/ADVANCED_PROGRAM_CURRICULUM_MAP.md). The curriculum PDFs themselves are not part of this repository.

## Features

- **Course catalogue and navigation:** course, module and lesson pages with breadcrumbs and previous/next links. Lesson URLs look like `/courses/logic-bloom/modules/code-explorers/week-01`.
- **Structured lessons:** hook, objectives, explanation, vocabulary, guided demo, hands-on activity, practice environment (where the week uses one), challenge, debugging task, knowledge check, extension, expected output and a "For teachers and parents" note. Foundation and Advanced lessons also show the class session plan, with rubrics for assessment sessions.
- **Interactive activities:** reusable activity types including multiple choice, ordering, matching, sorting, find-the-error, fill-the-gap, logic grids, a programmable grid rover, turtle geometry, pattern and music makers, charts, several simulations (particles, ecosystem, weather, orbits and others), an offline AI classifier and rule builder, and engineering planning tools.
- **Scratch 3.0** (`@scratch/scratch-gui` 16.0.1) embedded in the lesson, with 40 original starter projects, autosave, restore on return, reset to starter, and validated `.sb3` import and export.
- **Scratch Lab** (`/scratch-lab`): the lessons' Scratch 3 workspace on its own page, with its own autosaved project.
- **Python Lab** (`/python-lab`, a notebook of cells that share one running Python; lessons have a one-program version): CPython 3.14 via self-hosted Pyodide 314.0.8 in a Web Worker, a browser `turtle` module, a CodeMirror editor, Run/Stop/Reset, a 5-second time limit, friendly error explanations, interactive `input()`, a Tkinter-style browser GUI, autosave, `.py` download/import and PNG/SVG export. See [`docs/PYTHON_LAB.md`](docs/PYTHON_LAB.md).
- **Web Lab** (`/web-lab`): a multi-file HTML/CSS/JavaScript editor with a live preview in a sandboxed iframe (opaque origin, no network access), a console, phone/tablet preview widths, autosave, `.zip` download and file import. A clearly labelled mock API (`https://api.example.com`) answers requests inside the preview instead of live services.
- **Optional notebooks:** six Python notebooks (Young Innovators Weeks 58-63) for classes that prefer Google Colab.
- **My work** (`/my-work`): list, download and delete saved projects, see a storage estimate, and clear everything.
- **Accessibility and layout:** keyboard-only use, skip link, focus management, reduced-motion support, labelled controls and responsive layouts.
- **Source offer:** an AGPL-3.0 source page at `/source`, linked from every page footer.

## Technology stack

| Area | Technology |
|---|---|
| Language | TypeScript 5.9 (strict), plus small Python helper scripts |
| UI | React 18.3, React Router 7 |
| Build tool | Vite 8 with `@vitejs/plugin-react` |
| Package manager | npm 10 (lockfile: `package-lock.json`) |
| Runtime requirement | Node.js 22.x (`engines.node`) |
| Code editors | CodeMirror 6 (Python, HTML, CSS, JavaScript modes) |
| Block coding | `@scratch/scratch-gui` 16.0.1 (standalone build in a same-origin iframe) |
| Python in the browser | Pyodide 314.0.8 in a Web Worker, self-hosted |
| Storage | Browser IndexedDB (no server database) |
| Testing | Vitest 5 + React Testing Library + fake-indexeddb + jsdom, Playwright 1.65, a Python notebook runner (nbclient) |
| Deployment | Vercel (static build), or Docker (multi-stage build served by Nginx) |

More detail is in [`architecture.md`](architecture.md).

## Project structure

```text
GIAST-CodeLab/
├── content/            Course content: lesson text per course, starter/solution code,
│   │                   and extracted curriculum outlines (content/source/)
│   ├── logic-bloom/
│   ├── young-innovators/
│   ├── foundation/
│   ├── advanced/
│   └── courses.ts      Course registry
├── src/                Application code
│   ├── app/            App shell and routes
│   ├── pages/          Route pages (courses, lessons, Python Lab, Web Lab, My work, ...)
│   ├── lessons/        Lesson rendering
│   ├── activities/     Interactive activity components
│   ├── simulations/    Simulation activities
│   ├── scratch/        Scratch editor integration
│   ├── python/         Pyodide worker, controller, turtle and Tkinter-style shims
│   ├── weblab/         Web Lab editor, sandbox and mock API
│   ├── storage/        IndexedDB persistence
│   └── components/, hooks/, tools/, utils/, styles/
├── public/             Static files: brand assets, starter .sb3 projects, notebooks,
│                       the Web Lab sandbox runner, Scratch host page, licence files
├── scripts/            Build helpers (asset copying, starter generation, licence
│                       inventory, source archive, curriculum extraction)
├── tests/              unit/, integration/, curriculum/, python/ (Vitest),
│                       e2e/ (Playwright), notebooks/ (Python)
├── docker/             Nginx configuration and security headers
├── docs/               Curriculum mappings, testing, deployment, privacy and licence docs
├── Dockerfile, docker-compose.yml
├── vercel.json         Vercel build settings, routing, caching and security headers
├── vite.config.ts, tsconfig.json, playwright.config.ts, vitest.setup.ts
└── package.json, package-lock.json
```

`public/scratch/gui/` and `public/pyodide/` are not in the repository: `npm run dev` and `npm run build` copy them from `node_modules`.

## Getting started

### Prerequisites

- **Node.js 22.x** and npm 10. Node 23 and later are not supported by this project.
- Git.
- Optional: Python 3.10+ only to rebuild or test the notebooks. Python Lab itself needs no local Python.
- Optional: Docker, to build and run the container image.

### Install and run

```bash
git clone https://github.com/greyt1563/GIAST-CodeLab.git
cd GIAST-CodeLab
npm ci          # install the exact versions from package-lock.json
npm run dev     # copies Scratch and Pyodide into public/, then starts Vite on http://localhost:5173
```

### Environment configuration

The app needs no environment variables to run locally. The optional settings are documented in [`.env.example`](.env.example):

| Variable | Used by | Purpose |
|---|---|---|
| `PORT` | Docker Compose | Host port for the container (default `8080`) |
| `BASE_PATH` | Vite build, Docker | Serve the site under a sub-path such as `/codelab/` (default `/`) |
| `VITE_SOURCE_URL` | App (`/source` page) | Public URL of the source repository (optional) |
| `VITE_COLAB_GITHUB_PATH` | App | GitHub path holding the notebooks, to enable "Open in Colab" links (optional) |

To use them, copy the example and edit the copy:

```bash
cp .env.example .env
```

None of these values are secret. Never put credentials in `.env` files that could be committed; `.env` and `.env.*` (except `.env.example`) are ignored by Git.

## Development workflow

| Task | Command |
|---|---|
| Start the dev server | `npm run dev` |
| Type-check | `npm run typecheck` |
| Unit, integration, curriculum and Python Lab tests | `npm test` |
| Only the Python Lab tests | `npm run test:python` |
| Production build (to `dist/`) | `npm run build` |
| Serve the build | `npm run preview` (http://localhost:4173) |
| Browser end-to-end tests | `npm run build && npm run test:e2e` |
| Notebook tests | `npm run test:notebooks` (needs `pip install nbclient ipykernel ColabTurtlePlus==2.2.1`) |
| Everything | `npm run test:all` |

`npm test` also regenerates the curriculum audit document (`docs/CURRICULUM_AUDIT.md`). Playwright browsers are not downloaded automatically; install them with `npx playwright install` if needed.

The project has no separate lint or formatting script; `npm run typecheck` (strict TypeScript) is the static check.

Optional generators, whose output is already in the repository:

```bash
npm run starters    # rebuild the 40 starter .sb3 files in public/assets/starters
npm run notebooks   # rebuild the 6 notebooks in public/notebooks (needs Python 3)
npm run sbom        # rebuild docs/sbom.cyclonedx.json and the licence inventory
```

Test results recorded for past releases are in [`docs/TESTING.md`](docs/TESTING.md).

## Deployment

### Vercel

The live site at https://giast-codelab.vercel.app/ is deployed to Vercel with the Vercel CLI. `vercel.json` sets the build (`npm ci`, then `npm run build`, output in `dist/`), single-page-app routing, caching and security headers (including a Content Security Policy). Typical commands:

```bash
npx vercel deploy          # preview deployment
npx vercel deploy --prod   # production deployment
```

Pushing to this GitHub repository does not deploy the site unless a Vercel Git integration is set up separately. The full guide, domain setup and rollback steps are in [`docs/VERCEL_DEPLOYMENT.md`](docs/VERCEL_DEPLOYMENT.md). The local `.vercel/` folder created by `vercel link` is ignored by Git.

### Docker

```bash
docker compose up -d --build   # builds the image and serves the site on http://localhost:8080
curl http://localhost:8080/healthz
```

Sub-path hosting, HTTPS and configuration are covered in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## Security

- Never commit `.env` files, access tokens, API keys, private keys or deployment credentials. Use environment variables or your hosting provider's secret settings for anything private.
- Never upload real student, parent or teacher information. Use synthetic data (for example `name@example.com`) in examples and tests.
- The app stores student work only in the student's browser; see [`docs/PRIVACY_AND_SECURITY.md`](docs/PRIVACY_AND_SECURITY.md) for how code execution is isolated and its limits.
- Report security vulnerabilities privately, not in public issues. See [`SECURITY.md`](SECURITY.md).

## Contributing

Contributions are welcome. Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) for setup, coding standards, testing requirements, and branch and commit conventions.

## Documentation

- [`architecture.md`](architecture.md): how the app is built
- [`docs/PYTHON_LAB.md`](docs/PYTHON_LAB.md): Python runtime, `input()`, browser GUI, turtle API, limits
- [`docs/ADVANCED_PROGRAM_IMPLEMENTATION.md`](docs/ADVANCED_PROGRAM_IMPLEMENTATION.md), [`docs/FOUNDATION_PROGRAM.md`](docs/FOUNDATION_PROGRAM.md): course design notes
- [`docs/CURRICULUM_AUDIT.md`](docs/CURRICULUM_AUDIT.md): automated curriculum checks
- [`docs/TESTING.md`](docs/TESTING.md): test commands and recorded results
- [`docs/PRIVACY_AND_SECURITY.md`](docs/PRIVACY_AND_SECURITY.md): local storage, browser execution, isolation
- [`docs/VERCEL_DEPLOYMENT.md`](docs/VERCEL_DEPLOYMENT.md), [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md): hosting
- [`docs/KNOWN_LIMITATIONS.md`](docs/KNOWN_LIMITATIONS.md), [`docs/RELEASE_NOTES.md`](docs/RELEASE_NOTES.md), [`CHANGELOG.md`](CHANGELOG.md)
- [`docs/THIRD_PARTY_NOTICES.md`](docs/THIRD_PARTY_NOTICES.md), [`docs/LICENSE_INVENTORY.md`](docs/LICENSE_INVENTORY.md), [`docs/sbom.cyclonedx.json`](docs/sbom.cyclonedx.json)

## License

The application is distributed under the **GNU Affero General Public License v3.0 only** ([`LICENSE`](LICENSE)), because it includes the AGPL-3.0-only Scratch editor. GIAST's curriculum content is © GIAST; see [`LICENSE-GIAST.md`](LICENSE-GIAST.md), which also lists open licensing questions. The GIAST logo in `public/brand/` is GIAST's mark and is not covered by the AGPL (see [`public/brand/README.md`](public/brand/README.md)). Pyodide is MPL-2.0 (CPython: PSF licence) and CodeMirror is MIT. Third-party notices: [`docs/THIRD_PARTY_NOTICES.md`](docs/THIRD_PARTY_NOTICES.md).

Scratch is a project of the Scratch Foundation, in collaboration with the Lifelong Kindergarten Group at the MIT Media Lab. GIAST CodeLab is not made, endorsed or supported by the Scratch Foundation or MIT. The Scratch name and Scratch Cat are trademarks of the Scratch Foundation.

## Project status

This README describes the codebase as of its first publication on GitHub (version 1.3.0, December 2026). The automated test suites pass for this version, but the application has not undergone an independent, production-grade security assessment. Known limitations are listed in [`docs/KNOWN_LIMITATIONS.md`](docs/KNOWN_LIMITATIONS.md).
