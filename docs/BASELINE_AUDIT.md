# Baseline audit before the learning-experience update

Date: 11 December 2026. Code base: commit `0e3e4c5` (GIAST CodeLab 1.3.0, the version live at https://giast-codelab.vercel.app). Branch for this work: `feature/complete-learning-experience`.

## What was there

| Area | State at baseline |
| --- | --- |
| App | React 18 + Vite + TypeScript single-page app, static hosting on Vercel, no backend, no accounts. |
| Courses | 4 courses, 268 lessons: Logic Bloom 39, Young Innovators 69, Foundation Program 64, Advanced Program 96. |
| Storage | IndexedDB `giast-codelab` v1: `projects` (Scratch .sb3 per lesson) and `kv` (activity answers, `progress/<lessonId>`, `python:code:<slot>`, `weblab:v1:code:<slot>`, `weblab:v1:store:<slot>`). |
| Labs | Scratch 3 GUI in a same-origin iframe; Python Lab (Pyodide 314.0.8 in a Web Worker, CodeMirror 6); Web Lab (sandboxed iframe runner). |
| Checks | `tsc --noEmit` exit 0; Vitest 17 files, **1,238 / 1,238 passed** (logs in `docs/test-reports/learning-experience/baseline-*.txt`). |

## Problems found (mapped to the 10 requirements)

1. **Lesson order was teacher-first.** The page opened with the class session plan and used teacher wording in the child view: a scan found 412 places where lesson text said "Instructor…", "Students can…", "as a class", "on the board" and so on.
2. **No real completion.** A lesson was "complete" only when hands-on, debug and check were all complete. There was no finish button, no course percentage from unique lesson ids, no Continue Learning, and no versioned progress record.
3. **No rewards.** There were no stars, points, badges or streaks.
4. **Code shown as prose.** Many Foundation lessons printed Python as plain sentences. There was no copy button and no way to run an example, and the editors did not wrap long lines.
5. **Week 5 sent children to Google Colab.** That needs a Google account, and the lesson already had a built-in Python Lab.
6. **Naming.**
   - The Grade 3 module name did not describe its content.
   - Young Innovators (ages 8–9) and the Foundation Program (ages 10–12 in the source) both teach Scratch then Python, with no guidance on which to pick.
   - Cards had two competing buttons.
   - The fourth course was called "Advanced Program" in some places and "NextGen Coders Lab" in others.
   - The review claimed that both courses were for ages 10–12. That was **not reproducible**: the course data gives Young Innovators ages 8–9.
7. **Accessibility.**
   - Many buttons were 34–40 px tall.
   - Quiz numbers could overlap wrapped question text.
   - Ordering used tiny ▲▼ icons, and keyboard focus stayed on the old position after a move.
   - Disabled Check buttons gave no reason.
   - Success criteria were "☐" characters, not checkboxes.
8. **Layout.**
   - Week 1's "What you will have made" began with "20", copied from a slide.
   - The sticky "On this page" bar sat at a fixed 58 px, so it overlapped content under a taller (wrapped) header.
   - Python Lab examples were below the editor.
   - Editor hints were technical, and there was only one Run button.
9. **My Work.**
   - The storage warning appeared more than once.
   - "Clear all my data" sat on the page even when nothing was saved, and needed only one confirmation.
   - There was no Scratch tab, no counts, no "download everything" and no restore.
10. **Loading.** Web Lab and Scratch overlays had no error state or retry. The Scratch overlay text could overlap the editor, and spinners ignored reduced-motion.

Mobile navigation was a wrapping row of links with no menu button.

## Owner decisions needed

- **Ages:** none changed. The difference between Young Innovators and the Foundation Program is explained with "Pick this if…" text instead.
- **Production deploy:** waits for the owner's approval.
