# "Download All My Work" backup format (version 1)

Code: `src/storage/backup.ts`. Tests: `tests/unit/backup.test.ts`, `tests/e2e/learning.spec.ts`.

The file is `giast-codelab-my-work-YYYY-MM-DD.zip`: a standard ZIP (stored entries, UTF-8 names) that any unzip tool opens.

```
manifest.json
README.txt
scratch/<name>.sb3          the real Scratch 3 project files
python/<name>.py            Python programs
web/<name>/<files>          Web Lab projects (the learner's own file names when safe)
data/progress.json          { learner, kv, webStore }
```

## manifest.json

```json
{
  "format": "giast-codelab-backup",
  "version": 1,
  "app": "GIAST CodeLab",
  "appVersion": "1.4.0",
  "createdAt": "2026-12-11T12:00:00.000Z",
  "counts": { "scratch": 1, "python": 2, "web": 1, "lessonsCompleted": 3, "answers": 12 },
  "items": [
    { "kind": "scratch", "slot": "logic-bloom/week-07", "name": "Meet Scratch", "updatedAt": 1765450000000, "path": "scratch/meet-scratch.sb3", "bytes": 52011 },
    { "kind": "web", "slot": "lab", "name": "Web Lab playground", "updatedAt": 1765450000000, "path": "web/web-lab-playground/", "files": ["index.html", "js/app.js"], "bytes": 812 }
  ],
  "data": "data/progress.json"
}
```

- `slot` is the lesson id the project belongs to, or `lab` for the Scratch Lab, Python Lab or Web Lab playground.

## What is included and excluded

**Included** (allow-list):

- Scratch projects, Python programs and Web Lab projects;
- what Web Lab pages saved (`webStore`);
- the learner record (`learner:v1`);
- activity answers and lesson part progress (storage keys that start with a course id, or `progress/`).

**Never included:**

- copies of unreadable records (`learner:v1:corrupt:*`) and any other key;
- cookies, tokens and passwords. CodeLab has none, and nothing outside its own IndexedDB is read.

The README says so in plain words.

## Restore ("Restore from a backup" in My Work)

Restore first **checks** the file and writes nothing until the learner confirms.

**The whole file is rejected when** it is:

- empty, or over 200 MB;
- not a ZIP;
- missing `manifest.json`, or it is damaged;
- of another format, or from a newer format version.

**A single entry is skipped, with a reason, when:**

- its path is unsafe (absolute, `..`, backslash, drive letter, unknown top folder);
- its lesson does not exist in this version;
- it is a duplicate;
- its file is missing;
- it is an invalid `.sb3` (same checks as the Scratch importer);
- it is a `.py` that is not UTF-8 text, or is over 100 KB;
- it is a web project over 200 KB.

In `data/progress.json`, only allow-listed keys are used.

**Conflicts.** For projects that already exist on the device, the learner chooses:

- **keep** (the default): the device copy stays and the backup copy is not used;
- **replace**: the backup copy wins.

The same applies to answers. The learner record is always **merged**:

- completions keep the earliest date;
- stars and badges keep the best;
- the points ledger is joined by event id, so nothing is paid twice;
- practice days are joined.
