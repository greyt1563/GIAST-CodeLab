# Learning-experience update: how it is built

Version 1.4.0. No new runtime dependencies (`jszip`, already used for .sb3 checks, also reads backups).

## Lesson page (`src/pages/LessonPage.tsx`)

The child view comes first, in five numbered steps:

1. **Learn**
   - Hook, "Today you will…", the explanation and key words.
   - **Code examples** (`CodeBlock`).
2. **Try**
   - Follow-along steps, the activity, and "Fix the bug".
3. **Make**
   - What you are making or will see, the workspace (Scratch, Python Lab or Web Lab), and the challenge with real success-criteria checkboxes.
   - The extra challenge.
4. **Quiz**
5. **Finish** (`src/progress/CompletionPanel.tsx`)
   - "I Finished This Lesson", which becomes **Completed ✓**.
   - Stars and points, badges, the next achievement, and the next lesson.

Then `src/lessons/TeacherSection.tsx`, a collapsed `<details id="teachers">` that holds:

- the session plan and timings (`#session`);
- the browser-adaptation note;
- teaching notes (misconception, coaching, curriculum change);
- the optional Colab notebook;
- the **original curriculum wording** of every section the child view rewrote;
- the "coming next" note;
- the source PDF and page, and the PDF name of renamed modules.

**Child wording** (`src/lessons/childView.ts`). Text is taken from `content/child-view.ts` overrides first, then from small tested rules ("Students can" → "you can"). The lesson data itself is never changed. `tests/curriculum/child-view.test.ts` checks all 268 lessons for teacher wording.

**Code examples:**

- `content/code-examples.ts` holds runnable, formatted Python for 29 lessons.
- `src/utils/highlight.ts` is a token-only highlighter: joined tokens always equal the source (tested).
- **Run This** sends the code to the lesson's own Python Lab through a `request` prop, or opens `/python-lab` with router state. The Python Lab asks before replacing code the learner has changed.

## Progress and rewards (`src/progress/`)

- `model.ts`: pure, versioned functions (see `docs/PROGRESS_AND_REWARDS.md`).
- `store.ts`: one learner record in IndexedDB at `kv["learner:v1"]`.
  - Writes are serialised, and changes made while loading are replayed.
  - Unreadable records are copied to `learner:v1:corrupt:<time>` before a fresh start.
  - v1.3.0 `progress/*` records are migrated once; they are kept, not deleted.
  - Other tabs are kept in sync with BroadcastChannel.
- `tags.ts`: the lesson facts used by badges (loop, game, has a workspace, module).
- `useLessonProgress(id, onNewlyComplete)` reports a part only the first time it becomes complete, so restoring saved answers does not pay again.
- Labs call `reportProgramRun` after a successful run, which gives the First Program and First Loop badges.
- `CourseProgress.tsx` provides:
  - `ProgressBar`;
  - `ContinueButton`, the single primary "Start Learning" / "Continue Learning" action;
  - `moduleStatus`;
  - the home-page Continue Learning list.
- `RewardSummary.tsx` shows stars, points, lessons, streak, badges and the next achievement.

## Labs

- **Python Lab page:** the examples are above the editor (`content/python-lab-examples.ts`); the editor has line wrapping, child-friendly hints and a second **▶ Run again** under Output; keyboard shortcuts are in a help box.
- **Web Lab:** a preview loading overlay with an 8-second timeout, an error state and **Try again**, plus a second Run button.
- **Scratch:** a loading overlay with a 60-second timeout, an error state and **Try again**, which remounts the iframe. The iframe stays hidden until it is ready, so nothing overlaps.
- `LoadingState` is shared by all three. Its spinner stops under `prefers-reduced-motion`.

## Course pages and navigation

- `content/courses.ts`:
  - "Pick this if…" for every course, and "difference" text for Young Innovators and the Foundation Program;
  - Grade 3 renamed "Developer Tools, OOP + Math Logic", with the PDF name kept as `pdfName` and the URL slug unchanged;
  - the Advanced course shown as **NextGen Coders Lab**.
- `Layout.tsx`:
  - a ☰ Menu button under 900 px (`aria-expanded`, closes with Escape and after navigating), and an active-page indicator;
  - the header height published as `--header-h`, so the sticky "On this page" bar sits below the header.

## Activities

- `ReasonButton` (`src/activities/common.tsx`) shows the reason next to a disabled button and links it with `aria-describedby`. The text comes from the activity state (for example "Answer 2 more questions first.").
- Quiz question numbers are a separate badge, so they never overlap the text.
- Ordering has labelled **▲ Up** / **▼ Down** buttons; focus follows the moved item, and the new position is announced.
- All buttons and controls are at least 44×44 px.

## My Work (`src/pages/MyWorkPage.tsx`, `src/storage/backup.ts`)

- One save warning, a rewards summary, and Scratch, Python and Web tabs with counts (keyboard arrow keys move between tabs).
- **Download All My Work** builds a ZIP (see `docs/PROJECT_BACKUP_FORMAT.md`). **Restore from a backup** checks the file first, shows a preview, and asks "keep" or "replace" for conflicts. Progress is always merged.
- **Delete everything** is in a "Manage data" area at the bottom:
  - step 1 lists what will be deleted and offers a download first;
  - step 2 is a confirmation dialog.
  - The learner record is reloaded afterwards.
