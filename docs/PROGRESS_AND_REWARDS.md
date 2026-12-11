# Progress and rewards

All rules are in `src/progress/model.ts` (pure functions, unit-tested in `tests/unit/progress-model.test.ts`). Everything stays in the browser.

## Stored record

`IndexedDB giast-codelab → kv → "learner:v1"`:

```json
{
  "version": 1,
  "completions": { "<lessonId>": { "at": 1765450000000, "how": "manual | auto | legacy" } },
  "stars": { "<lessonId>": 1 },
  "ledger": { "<eventId>": { "points": 10, "at": 1765450000000, "reason": "Lesson completed" } },
  "badges": { "first-program": { "at": 1765450000000, "lessonId": "…" } },
  "practiceDays": ["2026-12-10", "2026-12-11"],
  "lastLesson": { "<courseId>": { "lessonId": "…", "at": 1765450000000 } },
  "criteria": { "<lessonId>": [0, 2] },
  "migratedAt": 1765450000000
}
```

- **Versioned.** A record with an unknown version, or one that cannot be read, is copied to `learner:v1:corrupt:<time>` and a new record is started. Lessons completed under 1.3.0 are recovered from `progress/*`. Individual bad entries are dropped and the good ones are kept.
- **Migration from 1.3.0.** Every lesson whose hands-on, debug and check were all complete becomes complete (`how: "legacy"`), with stars worked out the same way as new ones. This runs once (`migratedAt`). The old `progress/*` keys are kept.

## Completing a lesson

- **Manual:** the learner presses **I Finished This Lesson**.
- **Automatic:** the required parts (hands-on activity, debugging task and quiz) are all complete.
- **Opening a lesson never completes it.**
- Completion is idempotent. A later call can only raise the stars. Course and module progress count **unique lesson ids** that exist in the course, so unknown ids are ignored.

## Stars (1–3 per lesson, never go down)

| Stars | When |
| --- | --- |
| 1 | Lesson completed |
| 2 | Completed and the main activity (hands-on) complete |
| 3 | Completed, main activity complete and quiz passed |

## Points (one payment per event id)

| Event | Event id | Points |
| --- | --- | --- |
| Lesson completed | `lesson:<id>` | 10 |
| Activity part completed (hands-on, debug, challenge) | `activity:<id>/<part>` | 5 |
| Quiz passed | `quiz:<id>` | 10 |
| Project completed (a lesson with a workspace, used, then completed) | `project:<id>` | 15 |
| Badge earned | `badge:<badge>` | 20 |
| Module or grade completed | `module:<course>/<module>` | 25 |

## Badges

| Badge | Mandatory | How |
| --- | --- | --- |
| 🚀 First Program | yes | A successful run in Python Lab or Web Lab, or the green flag in Scratch |
| 🔁 First Loop | yes | Finish a loop lesson, or run Python or JavaScript code that contains a loop (comments ignored) |
| 🎮 First Game | yes | Finish a lesson whose title or activity is about a game |
| 🏗️ First Project | yes | Use a lesson's Scratch, Python Lab or Web Lab workspace and finish that lesson |
| 🔥 Three-Day Streak | no | Practise on 3 days in a row |
| 🔟 Ten Lessons | no | Finish 10 lessons |
| 🏆 Module Master | no | Finish every lesson of a module or grade |

"Next achievement" shows the first badge not yet earned, mandatory badges first.

## Streaks

- **Practice days** are the learner's **local calendar dates** (YYYY-MM-DD). One is recorded for completing a lesson or a part, or for a successful program run. Just opening a page does not count.
- **Comparing dates.** Dates are compared as whole UTC calendar days, so daylight-saving changes never break a streak.
- **Current streak.**
  - It counts back from today. If nothing has happened today yet, it counts back from yesterday, so the streak is still alive until the day ends.
  - Dates later than today (after travelling west) count as today.
  - The same day is never counted twice.

## Continue Learning

For each course (`continueTarget`):

1. the last lesson opened, if it is not finished;
2. otherwise the next unfinished lesson after it (then any unfinished lesson);
3. "Start Learning" with the first lesson when nothing has been done yet;
4. "All done" when every lesson is finished.

It never points to a lesson that is not in the course.
