# Contributing to GIAST CodeLab

Thank you for helping improve GIAST CodeLab. This guide explains the project setup, the standards we follow, and what a pull request needs.

## Development setup

The recommended local runtime is Docker Compose. You do not need to install Node.js or npm directly on your Windows machine to build and run the application.

### Prerequisites

- Git for Windows.
- Docker Desktop for Windows, configured to use Linux containers.
- Docker Desktop must be running before you use Docker Compose.

### Clone the repository

Open PowerShell or Windows Terminal and run:

```powershell
git clone https://github.com/greyt1563/GIAST-CodeLab.git
cd GIAST-CodeLab
```

If you have already cloned the repository, open a terminal in the existing `GIAST-CodeLab` folder instead.

### Build and run the application

From the repository root (the folder containing `docker-compose.yml`), run:

```powershell
docker compose up -d --build
```

This builds the application using the project's Dockerfile and starts the Nginx container in the background. The Node.js build environment is inside the Docker build stage; it is not necessary to install Node.js on the host PC.

Wait for the container health check, then inspect its status:

```powershell
docker compose ps
```

Open the application in your browser:

```text
http://localhost:8080
```

The default host port is `8080`. To use another port, create a `.env` file from `.env.example`, set `PORT` to an available port, and rebuild/start the application.

### Useful Docker Compose commands

Run these commands from the repository root:

```powershell
# View container status
docker compose ps

# Follow application logs
docker compose logs -f

# Stop and remove the container (keeps source files and images)
docker compose down

# Rebuild and restart after pulling or making code changes
docker compose up -d --build

# Check the application's health endpoint
Invoke-WebRequest http://localhost:8080/healthz
```

To stop viewing logs, press `Ctrl+C`. This exits the log view; it does not stop the container.

If port 8080 is already in use, set a different `PORT` in `.env`, for example `PORT=8081`, then run `docker compose up -d --build` and open `http://localhost:8081`.

### Troubleshooting

- **Docker daemon is unavailable:** start Docker Desktop and wait until it reports that Docker is running.
- **`docker` is not recognised:** install Docker Desktop, enable its command-line integration, and reopen the terminal.
- **Port is already allocated:** change `PORT` in `.env` to an unused port.
- **Build fails while downloading packages:** check internet access and Docker Desktop's network/proxy configuration, then retry the build.
- **Container is unhealthy:** inspect `docker compose logs` and check `http://localhost:8080/healthz`.

For build configuration and server-side deployment details, see [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## Owner-only instructions

The following two sections are operational notes for the GIAST CodeLab repository owner. They are not required steps for external contributors.

### Owner-only: deploy changes to the existing Vercel application

The production application is already deployed at:

https://giast-codelab.vercel.app/

The preferred deployment method is to push approved changes to the Git branch connected to the existing Vercel project. Do not create a new Vercel project for routine updates.

1. Make and test your changes locally using the Docker instructions above.
2. Check the Git working tree and review the changes:

   ```powershell
   git status
   git diff
   ```

3. Run the relevant project checks before deployment. The repository's documented checks include:

   ```powershell
   npm run typecheck
   npm test
   npm run build
   npm run test:e2e
   ```

   These commands require Node.js/npm in the environment where they are run. If you want to keep the host PC Node-free, run the equivalent checks in a dedicated development/test container or rely on the configured CI workflow once one is added. The production Docker build itself runs the type check and Vite build inside Docker, but it does not automatically run the complete test suite.

4. Commit the intended changes:

   ```powershell
   git add .
   git commit -m "Describe the change"
   ```

5. Push to the branch connected to the existing Vercel project. For the current production branch, this is normally `main`:

   ```powershell
   git push origin main
   ```

6. Open the existing project in the Vercel Dashboard. Check the deployment associated with the pushed commit and wait until its status is **Ready**.
7. Open https://giast-codelab.vercel.app/ and verify the changed pages and important workflows in the production application.

If you work on a feature branch, push that branch and check its Vercel Preview deployment first. Merge it into `main` only after reviewing the preview and confirming that the changes are ready for production.

**Important:** a successful local Docker build does not prove that the Vercel deployment succeeded. Verify the Vercel deployment status and test the live application after every production release.

### Owner-only: deploy using the Vercel CLI (alternative)

Use this only when you intentionally need to deploy from the local repository rather than relying on the Git integration.

1. Make sure the Vercel CLI is installed and you are logged in:

   ```powershell
   vercel --version
   vercel whoami
   ```

2. Ensure this local repository is linked to the **existing** Vercel project. If it is not linked, use `vercel link` and select the existing `giast-codelab` project. Do not create a new project.

3. From the repository root, deploy a preview first:

   ```powershell
   vercel
   ```

4. Open and test the preview URL returned by the CLI.
5. When the preview is verified and you intend to update production, run:

   ```powershell
   vercel --prod
   ```

6. Verify the production deployment in the Vercel Dashboard and test:

   https://giast-codelab.vercel.app/

The Vercel CLI deployment path is an alternative to Git-triggered deployment. Avoid deploying the same change through both methods unnecessarily.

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
