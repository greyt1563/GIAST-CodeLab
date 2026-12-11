# Final audit: GIAST Foundation Program release (v1.2.0)

Date: 11 December 2026. Machine: the owner's Windows 11 PC, portable Node 22.24.0, Google Chrome.
Labels: **PASS** (run and verified), **FAIL**, **BLOCKED** (could not be run for an external reason), **NOT TESTED**.

## Summary

The GIAST Foundation Program (ages 10–12, 64 weeks, 4 grades, 16 months, Python) was added as a third course next to Logic Bloom and Young Innovators, which are unchanged. All local checks pass. A Vercel Preview was deployed first. After the owner approved, v1.2.0 was published to production at https://giast-codelab.vercel.app (deployment giast-codelab-2i1mtc7rk-bkpct.vercel.app) and the browser tests were run against the live site.

## Requirements

| Requirement | Status | Evidence |
|---|---|---|
| Existing app preserved (no regeneration, no old ZIP, backup first) | PASS | Backup `giast-backups/codelab-before-foundation-20261211-0009.tar.gz`; baseline 454/454; all old tests still pass |
| Logic Bloom 39 / Young Innovators 69 lessons, ids, URLs, storage keys unchanged | PASS | curriculum tests, `routes.spec.ts` (all 172 URLs), audit of the two courses, notebooks 6/6 |
| 64 Foundation lessons, 4 grades × 16 weeks, 16 months × 4 weeks | PASS | `tests/curriculum/foundation.test.ts` |
| Each lesson matches its PDF page, title, grade and month | PASS | same; `docs/FOUNDATION_CURRICULUM_MAPPING.md` |
| Shared renderer, stable URLs `/courses/foundation/modules/<grade>/week-NN`, month navigation | PASS | integration and E2E tests (deep link + refresh for all 64) |
| Session type, objective, concepts, live coding + expected output, guided practice, assignment, build/test/peer review, learning outcome, PDF page | PASS | session plan on every lesson (E2E checks `#session` on all 64) |
| 120-minute time allocation | PASS | every plan totals 120 (test); labelled as CodeLab's suggestion (the PDF gives no minutes) |
| Starters, challenges, hints, solutions | PASS | 59 Python lessons, 118 programs executed in real Pyodide (`foundation-starters.test.ts`) |
| Python Lab `input()` bridge | PASS (Chrome) | runtime tests; E2E in shared and forced replay mode; NOT TESTED natively in Safari |
| Foundation-namespaced persistence, `.py` import/export | PASS | keys `python:code:foundation/week-NN`, `foundation/week-NN/<part>`; existing `.py` tests |
| Colab (W5) → CodeLab default | PASS | adaptation note (test) |
| VS Code (W33) → `.py` download + adult-assisted guide | PASS | `my_name.py` download name; guide in lesson |
| pip (W34) explained only | PASS | adaptation note |
| Git (W35) local simulation | PASS | `git-sim` activity, unit-tested diff, E2E renders it |
| Tkinter (W49–54, 56, 57, 61) → CodeLab Browser GUI (Tkinter-style compatibility), documented subset, clear errors | PASS | runtime tests; E2E form + `unknown option` error; `docs/PYTHON_LAB.md` |
| Snake (W53) playable and Playwright-tested | PASS | E2E: moves, arrow turn, pause, game over at wall, restart; Python play-through test |
| W62 JPG→PNG, W63 cartoonifier on a local canvas, no upload, not called Pillow | PASS | E2E (no non-GET requests, PNG result, download name), unit tests |
| W61 internet checker: same-origin check or labelled simulation | PASS | E2E: only same-origin requests; "SIMULATED" label |
| W64 duplicate finder: hashing, report, never deletes | PASS | unit tests (SHA-256 vector, groups), E2E (report, download, no delete control) |
| Currency weeks: fixed rates labelled static | PASS | `CURRENCY_NOTE` in Weeks 43/47 (test) |
| No instructor-only notes exposed | PASS | the PDF has none; test checks no speaker notes |
| Privacy: no accounts, backend, database, cloud save, analytics or tracking added | PASS | no server code; E2E request checks; `docs/PRIVACY_AND_SECURITY.md` |
| Accessibility | PASS (automated scope) | labelled controls, `aria-pressed` bits, keyboard GUI and Snake, status regions; no screen-reader session was run (NOT TESTED) |
| No dependencies added | PASS | `package.json` deps identical to backup; SBOM regenerated for version 1.2.0 only |
| Docs (README, architecture, FOUNDATION_PROGRAM, mapping, PYTHON_LAB, PRIVACY, CHANGELOG, progress, this file) | PASS | in repository |

## Test results

| Suite | Result |
|---|---|
| Typecheck | PASS |
| Vitest | PASS 812/812 (baseline 454) |
| Production build | PASS (main bundle 1,341 KB, 433 KB gzip; was about 1 MB / 330 KB) |
| Playwright, Chrome, local production preview | PASS 50/50 |
| Notebooks | PASS 6/6 |
| Microsoft Edge, Firefox, Safari, real phones and tablets | NOT TESTED |
| Docker image for this version | NOT TESTED |

Logs: `docs/test-reports/foundation/`.

## Deployment

| Step | Status |
|---|---|
| Vercel Preview `https://giast-codelab-h0lts3zlt-bkpct.vercel.app` (project giast-codelab, team BKPCT; build READY) | PASS (deployed) |
| Preview verified in a browser (routes, headers, Python, Snake) | BLOCKED: the preview is behind Vercel Authentication and the test browser is not signed in to Vercel. `vercel curl` would create a lasting "Protection Bypass for Automation" secret in project settings, which was not done without the owner's OK |
| Production (approved by the owner) | PASS: deployed READY; live headers include COOP same-origin and COEP credentialless; `/connectivity.txt` answers |
| Playwright, Chrome, against the live production site | PASS: 48/50 in the full run, then the 2 failures passed on rerun. One was a network `ERR_CONNECTION_RESET`; the other was a 120 s timeout while loading 43 lessons over the internet. Logs: `e2e-prod.txt`, `e2e-prod-rerun.txt` |
| Domains / DNS | Unchanged (none touched) |

## Security notes

- New headers: `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: credentialless` (needed for the fast `input()` mode). Scratch E2E tests pass with them; the Scratch media library (external CDN) was not re-tested.
- `.vercel/` and `.env.local` (OIDC token) are excluded from the release ZIP and were never printed.

## Known limitations

See `docs/KNOWN_LIMITATIONS.md` (Foundation section): suggested time split, practice-only rubric, simulated Git/internet checks, canvas image tools, replay-mode `input()` in Safari, Chrome-only testing.
