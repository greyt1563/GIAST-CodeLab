# Deploying GIAST CodeLab on Vercel

GIAST CodeLab is a static Vite site. Vercel builds it and serves `dist/` as static files: **no Vercel Functions, no server, no database**. Python runs in each student's browser. The Docker/Nginx deployment in `docs/DEPLOYMENT.md` still works and is unchanged in behaviour.

## Current deployment (10 December 2026)

- Vercel project `giast-codelab`, production address **https://giast-codelab.vercel.app** (first deployment, approved by the owner; Vercel requires a project's first deployment to be production).
- Verified on the live site: full Playwright suite 36/36 in Chrome, headers and caching checked with curl.
- Custom domain not connected yet (`giast.xyz` had no DNS on 10 Dec 2026); see the domain section below.

## Settings (in `vercel.json`, so they travel with the code)

| Setting | Value |
|---|---|
| Framework | `vite` |
| Install command | `npm ci` (uses `package-lock.json` exactly) |
| Build command | `npm run build` (copies the Scratch editor and Pyodide runtime, writes the licence inventory, type-checks, `vite build`, builds the AGPL source zip) |
| Output directory | `dist` |
| Node.js | 22.x (`"engines"` in `package.json`) |
| Base path | `/` (the site is served at the root of its domain) |

`.vercelignore` keeps `node_modules`, `dist`, the generated `public/scratch/gui` and `public/pyodide`, test output, logs, archives and any `.env` file out of the upload. The upload is about 3 MB of source; Vercel's CLI limit is 100 MB on Hobby.

### Routing

A single rewrite sends app routes (for example `/courses/young-innovators/modules/visual-python/week-58`) to `index.html`, so refreshing any page works. It never rewrites:

- anything under `/assets/`, `/pyodide/`, `/scratch/`, `/notebooks/`, `/licenses/`, `/brand/`, or `/source/giast-codelab-source.zip`;
- any path ending in a file extension (`.js`, `.mjs`, `.wasm`, `.zip`, `.json`, `.py`, `.sb3`, `.ipynb`, `.png` …).

So a missing asset returns a real 404 instead of HTML, and Vercel serves existing files before rewrites anyway.

### Headers

| Path | Cache-Control |
|---|---|
| everything (incl. HTML) | `public, max-age=0, must-revalidate` — HTML is always checked, so it never points at deleted assets |
| `/assets/*` (fingerprinted Vite bundles) | `public, max-age=31536000, immutable` |
| `/assets/starters/*` (Scratch starters, not fingerprinted) | `public, max-age=0, must-revalidate` |
| `/pyodide/*` (folder named after the pinned version) | `public, max-age=31536000, immutable` |
| `/scratch/*` | `public, max-age=604800` |
| `/brand/*` | `public, max-age=86400` |

Security headers on every response: `Content-Security-Policy` (same policy as Docker plus `'wasm-unsafe-eval'`; see `docs/PRIVACY_AND_SECURITY.md`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`. The policy allows workers (`worker-src 'self' blob:`), WebAssembly and the Scratch editor; it was checked against the Scratch editor and Python Lab in the browser tests.

`.wasm` is served as `application/wasm` and `.mjs` as JavaScript by Vercel's static server.

## One-time setup

All commands run in the project folder. Use the portable Node 22 on this PC (system Node 23 is not supported):

```powershell
$env:Path = "C:\Users\guddu\Codes\giast-tools\node-v22.24.0-win-x64;$env:Path"
```

1. **Log in** (interactive, in your own browser; nothing is stored in the project):
   ```powershell
   npx vercel@68.9.0 login
   ```
2. **Link a new project** (choose your team/account, answer **No** to "link to existing project" unless a dedicated CodeLab project already exists, and name it `giast-codelab`):
   ```powershell
   npx vercel@68.9.0 link
   ```
   This creates `.vercel/` locally (ignored by Git, the source zip and the release ZIP). Never link this folder to the project that serves the main `giast.xyz` website.

## Preview deployment (safe; does not touch any domain)

```powershell
npx vercel@68.9.0 deploy
```

Vercel prints a Preview URL such as `https://giast-codelab-xxxx.vercel.app`. Check it with the browser tests:

```powershell
$env:E2E_BASE_URL = "https://giast-codelab-xxxx.vercel.app"; $env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"; npx playwright test
```

Note: Vercel's first deployment of a brand-new project is a production deployment of the project's own `*.vercel.app` address. That is still only the Vercel address; no custom domain is attached until you add one.

If preview deployments are protected by Vercel Authentication (a team setting), open the URL while signed in to Vercel, or use a protection-bypass for automation.

## Production

```powershell
npx vercel@68.9.0 deploy --prod
```

Only do this after the Preview checks pass. Production updates the project's production `*.vercel.app` address and any domains attached to this project only.

## Domain: `codelab.giast.xyz` (recommended)

A subdomain keeps the existing `giast.xyz` website untouched.

1. In the Vercel dashboard: Project `giast-codelab` → Settings → Domains → Add `codelab.giast.xyz`.
   Or: `npx vercel@68.9.0 domains add codelab.giast.xyz`
2. Vercel shows the DNS record it needs. For a subdomain this is normally a **CNAME** record:
   `codelab` → the target Vercel shows (for example `cname.vercel-dns.com` or a project-specific `*.vercel-dns-*.com` value). **Use exactly the value Vercel shows.**
3. Add that record at the DNS provider for `giast.xyz`. **This needs the domain owner's approval**; it changes nothing else in the zone.
4. Wait until Vercel shows the domain as valid (HTTPS certificate is issued automatically), then open `https://codelab.giast.xyz` and run the browser tests against it.

If `giast.xyz` uses Vercel's nameservers, Vercel can create the record itself once the domain is added to the right team; still confirm first that `codelab.giast.xyz` is not already used.

### `giast.xyz/codelab` instead?

A separate Vercel project cannot take over a path on another site. Options:

- If the main `giast.xyz` site is on Vercel, add a rewrite in **that** project: `/codelab/:path*` → `https://<codelab-production-domain>/:path*`, and build CodeLab with `BASE_PATH=/codelab/`. This changes the main site's configuration and needs its owner's approval.
- Otherwise the main site's server or CDN needs an equivalent reverse proxy.

The subdomain is simpler and is the recommendation.

## Rollback

- Dashboard: Project → Deployments → pick the previous good deployment → **Promote to Production** (or "Instant Rollback").
- CLI: `npx vercel@68.9.0 rollback` (to the previous production deployment) or `npx vercel@68.9.0 rollback <deployment-url>`.
- Removing the domain: Project → Settings → Domains → Remove. Delete the DNS record afterwards if it is no longer wanted.

## Never

- Commit `.vercel/`, tokens or `.env` files.
- Point `giast.xyz` itself, or its nameservers, at this project without the owner's approval.
- Add Vercel Functions or a backend: the app is designed to work without one.
