# Testing report: learning-experience update (1.4.0)

Run on 11 December 2026 on the project PC (Windows 11, portable Node 22.24.0, Google Chrome). Raw logs are in `docs/test-reports/learning-experience/`.

| Check | Command | Result |
| --- | --- | --- |
| Baseline typecheck (before any change) | `tsc --noEmit` | exit 0 (`baseline-typecheck.txt`) |
| Baseline unit tests (before any change) | `vitest run` | 1,238 / 1,238 passed (`baseline-vitest.txt`) |
| Typecheck | `npx tsc --noEmit -p tsconfig.json` | exit 0 (`final-typecheck.txt`) |
| Unit, component, integration, curriculum, Python | `npx vitest run` | **24 files, 1,329 / 1,329 passed** (`final-vitest.txt`) |
| Production build | `npm run build` | exit 0 (`final-build.txt`) |
| Real-browser tests (Chrome, `vite preview`) | `npx playwright test` | **80 / 80 passed** (`e2e-full.txt`) |
| Colab notebooks (teacher option) | `nb-venv python tests/notebooks/test_notebooks.py` | 6 / 6 passed (`notebooks.txt`) |

## New tests

**Unit tests**

- `tests/unit/progress-model.test.ts` (19):
  - completion is never triggered by opening a lesson, and is idempotent;
  - stars never go down; points are paid once per event;
  - the 4 mandatory badges, streaks across time zones, daylight saving and year ends;
  - parsing of damaged records, migration from 1.3.0, merging;
  - unique-id progress and Continue Learning.
- `tests/unit/progress-store.test.ts` (7): saving and reloading; migration that keeps the old keys; an unreadable record is copied, not discarded; changes made while loading are kept; reload after delete-all.
- `tests/unit/highlight.test.ts` (8): the highlighter never changes code, including every lesson example.
- `tests/unit/backup.test.ts` (8):
  - ZIP contents and manifest; storage allow-list (no other keys, no corrupt copies); safe paths; app version;
  - full restore round trip; keep and replace never overwrite silently; bad files rejected; unsafe or unknown entries skipped.

**Page, curriculum and Python tests**

- `tests/integration/learning.test.tsx` (10):
  - section order and the collapsed For Teachers section; Week 5 has no Colab in the child view; the Week 1 text;
  - success-criteria checkboxes; the finish button and its effect on the module, course and home pages; migrated progress;
  - one primary button per course card; disabled-button reasons; the mobile menu; Copy Code and Run This.
- `tests/curriculum/child-view.test.ts` (5): no teacher wording in any of the 268 child views; teacher material kept.
- `tests/python/code-examples.test.ts` (34): every lesson code example and Python Lab example runs in real Pyodide (the deliberate "broken" example must fail).

**Real-browser tests**

- `tests/e2e/learning.spec.ts` (14):
  - finishing a lesson survives a reload and shows on the module and home pages;
  - Run This runs in the lesson's Python Lab;
  - Python Lab examples sit above the editor, with a second Run button and line wrapping;
  - Web Lab and Scratch loading states clear;
  - Download All My Work gives a valid ZIP;
  - the layout at **320×568, 375×667, 390×844, 430×932, 768×1024, 1024×768, 1366×768 and 1920×1080**: no sideways scrolling; the menu button under 900 px with 44 px links; the sticky On this page bar below the header; no lesson button under 44 px. Screenshots are in `screenshots/`.

## Existing tests changed, and why

| Test | Change | Reason |
| --- | --- | --- |
| `curriculum/advanced.test.ts` | course name `NextGen Coders Lab` | Requirement 6 (consistent naming) |
| `integration/pages.test.tsx` | lesson links counted inside the lesson list; My Work delete is now two steps | The new Start Learning button is also a lesson link; Requirement 9 |
| `e2e/advanced.spec.ts`, `e2e/foundation.spec.ts` | open a course by its card heading | The "Open …" buttons became Start Learning |
| `e2e/foundation.spec.ts` | open For Teachers before checking the adaptation note | Requirement 1 moves teacher notes into that section |
| `e2e/activities.spec.ts` | the Colab notebook link is checked inside For Teachers; the child view must not mention Colab | Requirement 5 |
| `e2e/routes.spec.ts` | checks the new section ids; `#expected` is no longer required | "What you are making" is left out when it only repeats an objective (Requirement 8) |
| `e2e/python.spec.ts` | Stop is clicked in the toolbar; the Output column includes the new Run again row | Requirement 8 adds a second Run/Stop button |
| `e2e/scratch.spec.ts` | two-step delete; new empty-state text | Requirement 9 |

## Problems the tests found and that were fixed

- Loop detection missed JavaScript `.forEach(` and `.map(`. A word-boundary bug, found by the unit tests.
- Find-the-bug line buttons were under 44 px tall. Found by the 8-size layout test.

## Not verified here

- The Vercel preview is behind Vercel Authentication, so the browser tests ran against a local `vite preview` of the same build, not against the preview URL.
- No testing with real screen readers (NVDA, VoiceOver), and no Safari or iOS testing. Checks were limited to roles, labels, focus and touch-target sizes.
- The Scratch loading **error** state (after 60 s) and the Web Lab preview error state (after 8 s) were not forced in a browser. The success path was tested in a browser.
- Restore from a backup was tested in unit tests (fake IndexedDB) and was not clicked through in a browser.
