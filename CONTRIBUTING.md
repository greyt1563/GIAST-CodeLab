# Contributing to GIAST CodeLab

Thank you for helping improve GIAST CodeLab. This guide explains how to set up the project, the standards we follow, and what a pull request needs.

## Development setup

1. Install **Node.js 22.x** (npm 10). Node 23 and later are not supported.
2. Clone and install:

   ```bash
   git clone https://github.com/greyt1563/GIAST-CodeLab.git
   cd GIAST-CodeLab
   npm ci
   npm run dev
   ```

3. Optional: copy `.env.example` to `.env` to change build settings. No environment variables are needed for local development.

See [`README.md`](README.md) for all commands and [`architecture.md`](architecture.md) for how the app is organised.

## Coding standards

- **TypeScript** in strict mode for application code (`src/`) and course content (`content/`). `npm run typecheck` must pass with no errors.
- **React** function components and hooks; keep components small and accessible (labelled controls, keyboard support, visible focus).
- Follow the style of the surrounding code: 2-space indentation, single quotes, semicolons.
- Keep the site static and private by design: no analytics, no trackers, no new network calls to third-party services, and no server-side data collection.
- Do not weaken the security headers in `vercel.json` or `docker/*.conf`, or the sandboxing of Python Lab and Web Lab, without a clear explanation in the pull request.
- Lesson content must follow the GIAST curriculum mappings in `docs/`. Keep wording age-appropriate.
- Add or update dependencies only when necessary, pin them through `package-lock.json` (`npm install` then commit the lockfile), and check their licences are compatible with AGPL-3.0.

## Testing requirements

Before opening a pull request, run:

```bash
npm run typecheck
npm test
```

If you change routes, lesson rendering, Scratch, Python Lab or Web Lab behaviour, also run the browser tests:

```bash
npm run build
npm run test:e2e
```

Add or update tests for new behaviour: unit tests in `tests/unit/`, component tests in `tests/integration/`, curriculum checks in `tests/curriculum/`, Python runtime tests in `tests/python/`, and browser tests in `tests/e2e/`.

## Branch naming

Create a branch from `main` using a short, descriptive name with a prefix:

- `feature/<short-description>` for new functionality
- `fix/<short-description>` for bug fixes
- `content/<course>-<short-description>` for lesson content changes
- `docs/<short-description>` for documentation only
- `chore/<short-description>` for tooling and maintenance

## Commit messages

- Use the imperative mood and keep the first line under about 72 characters, for example `Fix turtle reset in Python Lab`.
- Add a blank line and a short body when the reason for the change is not obvious.
- Keep each commit focused on one change.

## Pull requests

- Describe what changed and why, and link any related issue.
- Include screenshots for visible UI changes.
- Confirm that `npm run typecheck` and `npm test` pass (and `npm run test:e2e` where relevant).
- Keep pull requests small enough to review; split unrelated changes.
- Never include secrets, `.env` files, real student data or generated folders (`dist/`, `node_modules/`, `public/scratch/gui/`, `public/pyodide/`).

## Security issues

Do not report vulnerabilities in public issues or pull requests. Follow [`SECURITY.md`](SECURITY.md).

## Licence

By contributing, you agree that your contributions to the application code are licensed under the GNU Affero General Public License v3.0 only, as described in [`LICENSE`](LICENSE) and [`LICENSE-GIAST.md`](LICENSE-GIAST.md).
