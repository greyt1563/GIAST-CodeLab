# Python Lab

Python Lab is GIAST CodeLab's Python editor and runner. It is an **interpreter**, not a compiler: students type real Python 3 and it runs inside their own browser. There is no Python install, no account and no server.

- Optional playground: `/python-lab` (linked in the header), a **notebook** of code cells (see [Notebook](#notebook-python-lab)).
- Curriculum: the **GIAST Foundation Program** (Python from Week 3 to Week 64, see [`FOUNDATION_PROGRAM.md`](FOUNDATION_PROGRAM.md)) and Young Innovators Module 8, Weeks 58–63 (`/courses/young-innovators/modules/visual-python/week-58` … `week-63`). Each lesson opens Python Lab with its own starter program.
- Logic Bloom has no Python lessons and its sequence is unchanged. Young Innovators Weeks 26–34 stay on Scratch Pen.

## Notebook (`/python-lab`)

The playground works like a Jupyter notebook (`src/python/PythonNotebook.tsx`); lessons keep one program per page (`PythonWorkspace.tsx`).

- **Cells:** each has its own **▶ Run** button and its output, turtle drawing and app window right under it. Cells can be added anywhere, moved, and deleted (with Undo). **Run all** goes from top to bottom and stops at the first problem.
- **Shared Python:** all cells use one namespace, so a later cell can use the variables, functions, imports and turtles of cells that ran before it. The number in brackets, `[3]`, is the running order; `[ ]` means the current Python has not run the cell.
- **Last line:** if it is only an expression (`total`), its value is shown without `print()`; end it with `;` to hide it.
- **Errors** name cells by their place on the page (`File "Cell 1", line 2`). A `NameError` for something made in a cell that has not run yet says which cell to run first.
- **Stop and the 5-second limit** interrupt Python (`KeyboardInterrupt` through Pyodide's interrupt buffer), so variables are kept. If that does not work within 1.5 s, or the browser has no shared memory (Safari), Python restarts and the page says that the cells must run again.
- **`input()` in replay mode** runs the cell again for every answer; the harness first puts back the variables from before the cell, so nothing counts twice.
- **Turtle:** a cell with `import turtle` starts a new drawing. A cell without it, or one that uses a turtle made in an earlier cell, continues the drawing in its own picture. The drawing is open by default here.
- **App windows:** one at a time. Other cells can run while it is open and may add widgets to it; a new `tk.Tk()` in another cell replaces it.
- **Examples and Run This** go into a cell of their own and never replace the learner's code.
- **Saving:** the cells are stored as one `.py` program under the same key as before (`python:code:lab`), separated by `# %%` lines (the format used by VS Code and Jupyter tools). Code saved before the notebook opens as one cell. Outputs are not saved.
- **Keys:** Ctrl/Cmd+Enter runs the cell; Shift+Enter runs it and goes to the next one.

Tests: `tests/unit/notebook.test.ts`, `tests/python/notebook-runtime.test.ts` (real Pyodide), `tests/python/controller.test.ts`, `tests/e2e/notebook.spec.ts` (Chrome).

## Runtime

| Item | Value |
|---|---|
| Engine | Pyodide **314.0.8** (pinned exactly in `package.json`), CPython **3.14.2** compiled to WebAssembly |
| Where it runs | A dedicated module Web Worker (`src/python/python.worker.ts`), so the page stays responsive |
| Runtime files | `public/pyodide/314.0.8/` (copied from `node_modules/pyodide` by `scripts/copy-pyodide.mjs` on every `npm run dev`/`build`), served from the same origin. No CDN. |
| Download | About 13.5 MB the first time (`pyodide.asm.wasm` 9.6 MB, `python_stdlib.zip` 2.5 MB, `pyodide.asm.mjs` 1.3 MB), then cached by the browser (the folder is versioned, so it is cached as immutable) |
| Loaded when | Only when Python Lab, a Foundation Python lesson or a Young Innovators Week 58–63 lesson is opened (the editor is a lazy chunk; Scratch-only pages never request Pyodide — tested) |
| Time to ready | Measured on the development PC (Chrome, local preview): see `FINAL_AUDIT_AND_DEPLOYMENT.md` |

Official guidance followed (checked 10 Dec 2026): Pyodide needs a **module** worker (`pyodide.asm.mjs` is an ES module since 314.0.0); the self-hosted core files are `pyodide.mjs`, `pyodide.asm.mjs`, `pyodide.asm.wasm`, `python_stdlib.zip`, `pyodide-lock.json`, `package.json`.

### How a run works

1. The page (`src/python/controller.ts`) starts the worker and sends `init` with the runtime URL.
2. The worker loads Pyodide, installs the browser turtle module (`/giast/turtle.py`) and the run harness (`src/python/py/harness.py`), then removes network, storage and script-loading APIs from its own global scope.
3. **Run** sends the code. The harness compiles it as `main.py` and runs it in a fresh namespace. Printed text streams back as it happens; turtle commands stream back as JSON batches.
4. The result is either OK or an error with type, message, line number and a traceback trimmed to the student's own lines. The page adds a child-friendly explanation (`src/python/errors.ts`) under the real traceback and highlights the line in the editor.

### Limits

| Limit | Value | What happens |
|---|---|---|
| Run time | 5 s (configurable in code, clamped to 1–30 s) | The worker is **terminated** (so the code really stops) and a clean worker is started. The student sees "Your program ran for more than 5 seconds…". |
| Printed output | 50,000 characters per run | Output stops at the limit and the worker is terminated and restarted. |
| Console display | Last 60,000 characters | Older text scrolls away. |
| Turtle commands | 200,000 per run | `TurtleGraphicsError: Too many drawing commands`. |
| Program size | 100 KB | Saving and importing larger files is refused. |

**Stop** terminates the worker immediately. **Restart Python** (under the output) throws away every variable and module and loads a clean runtime. **Reset to starter** replaces the code (after a confirmation); it does not restart Python.

Stopping always means terminating and restarting the worker (the shared memory used for `input()` is not used to interrupt running code). A restart takes about 1–3 s because the browser has the files cached.

## Supported Python

- The full Python standard library that Pyodide ships: `math`, `random`, `time`, `itertools`, `collections`, `string`, `json`, `datetime`, `statistics`, `fractions`, `turtle` (GIAST version, below), etc.
- **Not available:** installing packages (no `micropip`/PyPI at runtime; `import numpy` gives `ModuleNotFoundError`), files on disk beyond Pyodide's in-memory file system, subprocesses, sockets/network (so `requests`, `urllib` downloads and `socket` connections fail), real `tkinter` (see the CodeLab Browser GUI below), Pillow and OpenCV.
- Differences from desktop CPython: `time.sleep()` blocks the worker (it still counts towards the 5 s limit); there is no real terminal; `input()` is handled by the page (below).

## Browser turtle (`import turtle`)

Desktop Python's `turtle` needs Tk and a window, which do not exist in a browser. Python Lab replaces it with `src/python/py/turtle.py`, an original module with the **same API**, so the curriculum's ordinary code works unchanged:

```python
import turtle
t = turtle.Turtle()
t.forward(100)
t.right(90)
turtle.done()
```

Python computes every position, heading, circle and fill; the canvas only draws what it is told. The world is 800 × 600 turtle units with (0, 0) in the middle, y up, heading 0 = east, angles in degrees, colour mode 1.0 (as in desktop turtle).

### Supported

| Area | Commands |
|---|---|
| Create | `turtle.Turtle()`, `turtle.Pen()`, `turtle.RawTurtle()`, `turtle.Screen()`, `turtle.getscreen()`, module-level functions on a default turtle (`turtle.forward(100)` …) |
| Move | `forward`/`fd`, `backward`/`back`/`bk`, `left`/`lt`, `right`/`rt`, `goto`/`setpos`/`setposition` (also `goto((x, y))`), `setx`, `sety`, `setheading`/`seth`, `home`, `circle(radius, extent, steps)` |
| Read | `position`/`pos` (a `Vec2D`), `xcor`, `ycor`, `heading`, `towards`, `distance`, `isdown`, `isvisible`, `filling` |
| Pen | `penup`/`pu`/`up`, `pendown`/`pd`/`down`, `pensize`/`width`, `pencolor`, `fillcolor`, `color` (names, `#hex`, `(r, g, b)`; `colormode(255)`), `speed` (0–10 or `"fastest"`… — controls animation only) |
| Draw | `begin_fill`/`end_fill` (even-odd fill, drawn under the outline), `dot(size, colour)`, `write(text, move, align, font)`, `stamp` |
| Look | `hideturtle`/`ht`, `showturtle`/`st`, `shape` (`classic`, `arrow`, `turtle`, `circle`, `square`, `triangle`, `blank`) |
| Clear | `clear` (this turtle's drawing), `reset` (drawing + state), `Screen().clear()`/`clearscreen()`, `Screen().reset()` |
| Screen | `bgcolor`, `title`, `setup(width, height)`, `screensize`, `window_width`, `window_height`, `colormode`, `tracer`, `update`, `delay`, `turtles`, `getshapes` |
| Finish | `done()`, `mainloop()`, `exitonclick()`, `bye()` — safe no-ops so normal programs end cleanly |

Colour names are the CSS/Tk names (`"light blue"` works). A bad colour raises `TurtleGraphicsError: bad color string: …` like desktop turtle; a non-number distance raises `TypeError`. Nothing is silently drawn wrong.

### Not supported (raise `TurtleGraphicsError` with an explanation)

Keyboard/mouse events (`onkey`, `onclick`, `listen`, `ondrag` …), timers (`ontimer`), dialogs (`textinput`, `numinput`), `bgpic`, custom shapes (`register_shape`/`addshape`), `shapesize`, `undo`, `clearstamp(s)`, `getcanvas`. Saving with `getcanvas().postscript()` is replaced by the **Save PNG** / **Save SVG** buttons.

### When the Turtle drawing panel is shown

- The **Turtle drawing** panel appears only for programs that use turtle. Ordinary programs (`print`, `input()`, maths, tkinter apps) never show an empty canvas or a turtle toggle, so **Output** gets the space.
- Detection is done by the running program, not by searching the code text: while the student's program runs, the harness (`src/python/py/harness.py`) watches Python's `__import__`, so `import turtle`, `import turtle as t`, `from turtle import *`, `from turtle import Turtle`, an `import turtle` inside a function that is called, and `__import__("turtle")` are all seen the moment they run. A drawing command made by the turtle module (for example after `importlib.import_module("turtle")`) also counts. The word "turtle" in a string, a comment or code that never runs does not.
- The worker sends a `turtle-used` message as soon as the import runs (so the toggle is there even while the program waits at `input()`), and the run result carries `turtle: true`.
- When turtle is used, a **Show Turtle drawing** button appears above Output. The panel is **collapsed by default**; the button expands it and changes to **Hide Turtle drawing** (`aria-expanded` tells screen readers the state). Hiding only collapses the panel: Python is not restarted and the drawing is kept. Once opened, the panel stays open for later turtle runs.
- When the next run does not use turtle (for example after changing the program to ordinary Python), the toggle and panel are removed; a later turtle program starts collapsed again. Editing the code without running it does not change the panel.
- The lesson setting `turtle` (in lesson Python environments) no longer has any effect; it is kept so existing lessons still work.

### Layout

- Desktop (wider than 900 px): editor on the left, Output on the right. Output fills the column (at least 360 px high, about 520 px on a 1366×900 screen) and scrolls on its own. When the Turtle drawing is open, the editor grows to the same height so there is no gap, and Output keeps at least 360 px.
- Phones and tablets (900 px and narrower): editor, Turtle drawing (if open) and Output are stacked; Output is at least 300 px or 45% of the screen height, at most 75%, with its own scroll bar. No sideways scrolling.

### Canvas

- Keeps the 4:3 world proportion and resizes with the window (high-DPI aware).
- **Grid** shows a 50-unit grid with the origin and axis labels.
- New drawing marks animate according to the turtle's `speed()`; **Skip animation** draws everything at once; reduced-motion users get instant drawing.
- **Save PNG** and **Save SVG** export the drawing (Week 63's printable art badge).

## input()

`input("question")` works. The question appears under the output with an answer box; the student types and presses Enter (an empty answer is allowed). Each answer is echoed into the output, as in a terminal. **■ Stop** cancels a program that is waiting. Time spent waiting for an answer does not count towards the 5-second limit.

There are two mechanisms, chosen automatically (`inputModeFor()` in `src/python/controller.ts`):

| Mode | When | How |
|---|---|---|
| **shared** | The page is cross-origin isolated (`self.crossOriginIsolated` and `SharedArrayBuffer`), which the site's headers make true in Chrome, Edge and Firefox | The worker sleeps on a `SharedArrayBuffer` with `Atomics.wait` until the page writes the answer. Only the worker blocks; the page stays responsive. |
| **replay** | Browsers without cross-origin isolation (for example Safari, which does not support `COEP: credentialless`) | When the program reaches an `input()` with no answer yet, it stops with an internal "needs input" signal. After the student answers, the page runs the program again from the start with all answers so far, hides output already shown, and seeds `random` with the same value each time, so the visible result matches a normal run. Programs are limited to 200 answers per run in this mode. |

Replay mode re-runs code from the top. Programs whose behaviour depends on the clock (`time.time()`) between questions may differ slightly; everything the course uses behaves the same. A test can force replay with `localStorage['giast:python-input'] = 'replay'`.

Cross-origin isolation comes from `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: credentialless` (set in `vercel.json`, `docker/security-headers.conf` and the Vite dev/preview servers). `credentialless` (not `require-corp`) keeps the Scratch asset host working, because cross-origin requests are sent without cookies instead of being blocked.

## CodeLab Browser GUI (Tkinter-style compatibility)

`import tkinter as tk` (and `from tkinter import messagebox`) loads GIAST CodeLab's **CodeLab Browser GUI**: a Python module with Tkinter's names that describes the window as JSON; the page draws it with HTML/SVG (`src/python/GuiWindow.tsx`). It is **not real Tkinter** and there is no desktop window. Source: `src/python/py/tkinter/`.

How it runs: the program builds widgets and calls `mainloop()`. The program's main part then ends, but the worker keeps the app "open": clicks, typing, keys and `after()` timers are sent to Python, which runs the callback and sends an updated snapshot. The status shows "App window running". Each callback has the normal 5-second limit. **■ Stop** or the window's × closes the app.

### Supported subset

- `Tk()` (one window): `title`, `geometry`, `resizable`, `minsize`, `configure(bg=…)`, `protocol`, `mainloop`, `quit`, `destroy`.
- Widgets: `Label`, `Message`, `Button` (`command`, `invoke`), `Entry` (`get`, `insert`, `delete`, `show`), `Text` (`get`, `insert`, `delete`, `see`), `Listbox` (`insert`, `delete`, `get`, `size`, `curselection`, `selection_set/clear`), `Frame`, `LabelFrame`, `Canvas`.
- Canvas: `create_rectangle`, `create_oval`, `create_arc` (drawn as an oval), `create_line`, `create_polygon`, `create_text`, `delete`, `coords`, `move`, `moveto`, `itemconfigure`/`itemconfig`, `itemcget`, `find_all`, `find_withtag`, `gettags`, `bbox`, `find_overlapping`, `tag_raise`, `tag_lower`, tags.
- Variables: `StringVar`, `IntVar`, `DoubleVar`, `BooleanVar` (`get`, `set`, `trace_add`, `textvariable=`).
- Layout: `pack` (side, fill, expand, padx/pady), `grid` (row, column, columnspan, sticky, padding), `place` (x, y), `pack_forget`, `grid_columnconfigure/rowconfigure`.
- Events: `bind` / `bind_all` for keys (`<Key>`, `<Up>`, `<Down>`, `<Left>`, `<Right>`, `<space>`, `<Return>`, letters) and mouse clicks (`<Button-1>` on a canvas), with `event.keysym`, `event.char`, `event.x`, `event.y`; `unbind`.
- Timers: `after(ms, func)`, `after_idle`, `after_cancel`.
- Common options: text, bg/background, fg/foreground, font, width, height, padx, pady, relief, borderwidth, command, textvariable, state, anchor, justify, wraplength, show and a few cosmetic ones (cursor, highlight…, which are accepted and ignored).
- `messagebox.showinfo`, `showwarning`, `showerror` (shown as a message strip above the window).

### Not supported (clear `TclError`)

Unknown widget options (`unknown option "-x" (the CodeLab Browser GUI does not support it)`), `Toplevel` (second windows), `ttk`, `filedialog`, `simpledialog`, `colorchooser`, `scrolledtext`, `Menu`, `Scale`, `Checkbutton`, `Radiobutton`, `Spinbox` and other widgets, `PhotoImage`/`create_image`, `create_window`, `tag_bind`, and `messagebox.ask…()` dialogs (they would have to pause the program; use buttons instead). The error message says it is a CodeLab Browser GUI limit, not a bug in the student's code.

Keyboard games: click the app window first (it then takes the keyboard). Arrow keys and Space go to the program instead of scrolling the page.

## Editor

CodeMirror 6 (bundled, no CDN) with Python highlighting, line numbers, bracket matching, search and undo.

- **Ctrl+Enter / Cmd+Enter** runs the code — only while the editor has focus.
- **Tab** indents inside the editor. To leave the editor with the keyboard, press **Esc then Tab** (CodeMirror's standard escape).
- Buttons: Run, Stop, Reset to starter, Copy code, Download .py, Open .py, Full screen, Grid, Skip animation, Save PNG, Save SVG, Clear output, Restart Python.

## Saving, import and export

- Code autosaves 0.8 s after typing stops, in IndexedDB database `giast-codelab`, store `kv`, key `python:code:<slot>` (`<slot>` is `lab` or a lesson id such as `young-innovators/week-58` or `foundation/week-06`). Scratch projects live in the separate `projects` store and are never touched.
- Reloading restores the saved code ("Your saved code was restored.").
- **Download .py** saves the editor's code as a UTF-8 `.py` file (Foundation lessons use the PDF's file name where it gives one, e.g. `my_name.py` in Week 33).
- **Open .py** accepts files ending in `.py`, up to 100 KB, valid UTF-8 text without NUL bytes; it asks before replacing the code in the editor. Windows line endings and a BOM are normalised.
- **My work** lists saved Python programs with Download and Delete.
- Clearing site data, private windows or a different device lose saved code: students should download `.py` copies.

## Foundation Program lessons

Weeks 3–34, 36–47, 49–59 and 61–64 open Python Lab (Weeks 1–2 are computer basics, Week 35 uses the Git simulation, Weeks 48 and 60 are showcase/presentation sessions) with a starter and a possible solution from `content/foundation/grade-1..4.ts`. Lessons that use `input()` list example answers. Weeks 49–54, 56, 57 and 61 use the CodeLab Browser GUI; Week 53 is a playable Snake game. All 118 programs are executed by `tests/python/foundation-starters.test.ts`.

## Young Innovators lessons (Weeks 58–63)

Starter and solution programs are in `content/young-innovators/python-starters.ts`; every one is executed by the tests.

| Week | Starter | Solution idea |
|---|---|---|
| 58 Meet Python Through Pictures | Zig-zag line pattern with `forward`, `backward`, `left`, `right` and a "YOUR TURN" | Letter L plus a small labyrinth (12+ command lines) |
| 59 Turtle Shapes and Angles | Filled square + triangle; task: pentagon and hexagon | Geometric Shape Gallery: 4 filled polygons, 4 border widths |
| 60 Reusable Instructions | `draw_square()` and `jump_to()` called 3 times; task: `draw_star()` | Night skyline with `draw_building()` and `draw_star()` |
| 61 Variables Through Visual Experiments | `draw_star(size)` at two sizes + expanding spiral | Parameterised mandala visualiser (`size`, `color_name`, `sides`) + spiral |
| 62 Python Mini Challenge | Three tiers listed + **seeded bug** (`t.right(9)` makes a blob) | Bug fixed (91°) + Hypnotic Tunnel |
| 63 Creative Programming Gallery | Commented "Galaxy Mandala" ending in `turtle.done()` | Fully commented gallery version with a starry border and title card |

The optional Google Colab notebooks from the earlier release are still offered on each lesson ("Prefer Google Colab?") and are unchanged.

## Troubleshooting

| Problem | Fix |
|---|---|
| "Loading Python…" for a long time | The first load downloads about 13.5 MB. On a slow school network wait, or open Python Lab once on each device before the lesson. |
| "Python could not start" | The browser blocked WebAssembly or workers (very old browser, strict school filter or a content blocker). Use a current Chrome, Edge, Firefox or Safari. Check that `/pyodide/314.0.8/pyodide.asm.wasm` loads. |
| Program stops after 5 seconds | A loop does not end, or the program does too much. Look for `while True` without `break`. |
| Drawing is slow | Add `t.speed(0)` or press **Skip animation**. |
| The program waits and nothing happens | It is waiting for `input()`: type in the answer box under the output and press Enter. |
| `... is not available in the CodeLab Browser GUI` / `unknown option` | The program uses a Tkinter feature outside the supported subset (above). Use a supported widget or option. |
| Keys do nothing in a GUI game | Click the app window first so it has the keyboard. |
| Code disappeared | Browser data was cleared or another browser/device is used. Re-open a downloaded `.py`. |

## Security notes

See `docs/PRIVACY_AND_SECURITY.md`. In short: the Worker and WebAssembly sandbox are good isolation but not a perfect security boundary; the CSP (`connect-src 'self'`, `script-src 'self'`) and the removal of network/storage APIs inside the worker keep student code from reaching the network or the app's stored data.

## Tests

- `tests/python/runtime.test.ts` (real Pyodide in Node): the 20 acceptance cases that do not need a browser, every turtle command group, error explanations, output and command limits, all six starters and solutions.
- `tests/python/controller.test.ts`: timeout, Stop, Reset, crash recovery, output-limit handling, scene validation, autosave/restore, Scratch separation, `.py` validation.
- `tests/e2e/python.spec.ts` (Chrome): real worker in the production build — run, draw, errors with line highlight, 5 s timeout and recovery, Stop, output flood, autosave across reload, `.py` export/import/reject, reset, keyboard shortcuts, all six lessons, and that Scratch-only pages never load Pyodide and that no student code leaves the browser.

- `tests/python/runtime.test.ts` also covers `input()` (replay signal, answers, seeds) and the CodeLab Browser GUI (widgets, layout, events, timers, canvas, unsupported features).
- `tests/python/foundation-starters.test.ts`: every Foundation starter and solution, and a Snake play-through.
- Conditional Turtle panel: `tests/python/runtime.test.ts` ("Turtle detection": import styles, no text matching, `input()` programs, switching programs, `__import__` restored), `tests/python/workspace-turtle.test.tsx` (the page: no panel for ordinary/`input()` programs, Show/Hide toggle, drawing kept, stale panel removed), `tests/e2e/python.spec.ts` (the six scenarios in Chrome, Output size, canvas pixels unchanged after hide/show) and `tests/e2e/responsive.spec.ts` (phone and tablet stacking).
- `tests/e2e/foundation.spec.ts`: `input()` in shared and replay mode, cross-origin isolation, a GUI form, an unsupported-option error and keyboard Snake in Chrome.

Run: `npm run test:python` (unit) and `npx playwright test tests/e2e/python.spec.ts` after `npm run build`.
