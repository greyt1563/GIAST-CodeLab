# Known limitations

## Browser-local storage

- All work (Scratch projects, answers, notes, progress) is stored in IndexedDB in the browser that created it. It does not move to another device or browser, and other people using the same browser profile can see it.
- Browsers can delete it: clearing site data, private/incognito windows (deleted when closed), Safari's 7-day limit on script-writable storage for sites not used recently, and low-disk eviction. The app warns about this next to the Scratch workspace and on My Work, asks the browser for persistent storage when the student presses the button on My Work, and encourages downloading `.sb3` files. The browser may refuse persistence.
- If IndexedDB is unavailable (some private modes, blocked storage), activities still work but nothing is saved; the Scratch panel shows "Save failed" with the reason.
- Storage is per origin: changing the domain or port starts students with empty storage.

## Python Lab (Foundation Program, Young Innovators Weeks 58-63 and /python-lab)

- Python runs in the student's browser with Pyodide 314.0.8 (CPython 3.14.2 compiled to WebAssembly). The first open downloads about 13 MB of runtime (wasm 9.6 MB, standard library 2.5 MB); measured cold start to "Python ready" was about 3.6 s on a fast local connection. Slow school networks will take longer; the files are cached afterwards.
- Only the standard library is available. `pip`, `micropip` and packages from PyPI are not loaded, and the worker has no network access (fetch, XHR, WebSocket and similar are removed).
- `input()` works through an answer box under the output. In browsers without cross-origin isolation (Safari, which lacks `COEP: credentialless`) it uses **replay mode**: the program re-runs from the start with the answers so far. Output and `random` match a normal run, but code that reads the clock between questions can behave slightly differently, and a run is limited to 200 answers.
- `import tkinter` is the **CodeLab Browser GUI (Tkinter-style compatibility)**, not real Tkinter: one window drawn in the page, a documented subset of widgets and options (see PYTHON_LAB.md). Other widgets (`ttk`, `Menu`, `Checkbutton`…), second windows, images on a canvas and `messagebox.ask…()` raise a clear error. Layout and fonts look similar to, but not exactly like, desktop Tkinter. Each callback still has the 5-second limit.
- Python cannot use the network (`requests`, `socket`), install packages (`pip`), use Pillow/OpenCV, or reach the computer’s files. The Foundation lessons that need these (Weeks 34, 61–64) use labelled browser tools or simulations instead (FOUNDATION_PROGRAM.md).
- Stop and the 5-second time limit work by terminating the worker and starting a new one, so Python state is reset after a stop and the next run waits about 2.5 s for a fresh runtime.
- The browser `turtle` module is GIAST's own implementation of the common turtle API. Mouse/keyboard events, `ontimer`, dialogs (`textinput`, `numinput`), `bgpic`, custom shapes and `undo` raise a clear `TurtleGraphicsError`. Fonts in `write()` use the browser's fonts, so text can look slightly different from desktop Python.
- Week 63 saves the drawing as PNG or SVG from the canvas; desktop turtle's `.eps` export is not available.
- Python programs are saved only in this browser (IndexedDB), like Scratch projects. Download the `.py` file to keep a copy.
- Google Colab is still offered as an optional notebook download; the Colab notes below apply only to students who choose it.

## Google Colab (optional, Weeks 58-63)

- Colab needs a Google account, an internet connection and Google's terms; schools may need a managed account. Giast CodeLab cannot check any of this.
- Colab cannot open a notebook directly from giast.xyz. By default students download the `.ipynb` and upload it in Colab (instructions are on the lesson). One-click links work only if GIAST publishes the notebooks in a public GitHub repository and sets `VITE_COLAB_GITHUB_PATH`.
- Each notebook installs ColabTurtlePlus 2.2.1 from PyPI in its first cell, so it needs internet inside Colab.
- **The notebooks were executed with a local Jupyter kernel (Python 3.13.18, ColabTurtlePlus 2.2.1, nbclient 0.11.0, ipykernel 7.4.0), not inside Google Colab.** Colab's Python version and its handling of the library's HTML/SVG output were not tested.
- `turtle.saveSVG()` in Week 63 triggers a browser download of the SVG file (that is how ColabTurtlePlus 2.2.1 implements it); the local test checked that the download script containing the SVG is produced, not that a browser saved the file.

## Scratch editor

- The editor is large (about 17 MB of JavaScript, 5.8 MB gzipped). The first open on a slow connection can take a while; later opens use the browser cache.
- The Scratch sprite/sound/backdrop **library** loads media from the Scratch Foundation's server (`cdn.assets.scratch.mit.edu`) when a student opens it. This is the only external request the app can make, it is disclosed on the Privacy page, and it can be disabled or mirrored (see DEPLOYMENT.md §9). With it disabled, students can still paint, upload and use the starter projects' assets.
- Extensions that need hardware or online services (micro:bit, LEGO, text-to-speech, translate) are part of the editor but were not tested and may not work without their services. Video sensing needs a camera permission and was not tested.
- Change events are ignored for 0.8 s after a project loads (the editor fires spurious changes while it settles). An edit made in that first 0.8 s is saved with the next change or when the tab is hidden, not immediately.
- The editor is designed for screens about 1024 px wide or larger. On phones it is usable only in landscape and is cramped. Touch dragging of blocks on tablets works in Scratch itself but was not tested here.

## Devices and browsers

- Browser tests ran in Google Chrome and Microsoft Edge (desktop, Windows), plus phone (375×812) and tablet (768×1024) viewports emulated in Chrome. Firefox, Safari, iPadOS and real Android devices were not tested.
- The main application bundle is larger than before (all 172 lessons are in one bundle; see FINAL_FOUNDATION_RELEASE_AUDIT.md for the measured size). It loads once and is cached; splitting it per course is a possible improvement.
- Audio (beat maker, Scratch sounds) needs a user gesture first, as all browsers require.

## Curriculum

- Lesson content is based on automatic PDF text extraction plus written content. The automated audit checks structure, sequence, page numbers and the approved changes; it cannot judge whether the teaching is right for the age group. A GIAST teacher should review the lessons.
- Activities replace classroom materials named in the PDFs (cards, stickers, tablets, Trinket, Canva, physical kits) with on-screen equivalents; each such lesson has an "adaptation" note in the teacher section.
- The AI-literacy activities use small made-up datasets and a nearest-neighbour model in the browser. They teach the ideas (training data, bias, confidence, checking facts) without a real AI service, by design.

## Deployment and testing

- In the build environment, `docker compose up -d --build` could not download npm packages inside the container because of the sandbox's TLS-inspecting proxy. The image was built with `docker build --network host --secret id=npm_ca,...` (the same Dockerfile) and then started with `docker compose up -d --no-build`. On a normal server, `docker compose up -d --build` is expected to work but was not run successfully here.
- The sub-path deployment (`BASE_PATH`) was checked with `vite preview`, not behind a real reverse proxy.
- No load testing was done.

## Licensing matters requiring review

See `THIRD_PARTY_NOTICES.md` §6 and `../LICENSE-GIAST.md` §3. In short: confirm the AGPL §13 source-offer method, the licence of GIAST's curriculum content inside AGPL source files, the descriptive use of the Scratch name and the default Scratch Cat, the 15 packages flagged in `LICENSE_INVENTORY.md`, and the use of the Scratch Foundation's media server. Licence compliance has not been independently certified.

## GIAST Foundation Program

- The weekly class time split (120 minutes) is CodeLab's suggestion; the PDF gives no minutes. Month names are CodeLab's labels.
- Week 27's rubric is a practice self-check saved in the browser. It is not a grade and is not sent to the instructor.
- Week 33 (VS Code) and Week 34 (pip) cannot be done fully in a browser: VS Code installation is an adult-assisted guide and pip is explained only. Week 35 is a Git simulation, not real Git/GitHub.
- Week 61's check only tests whether this device can reach the CodeLab website (`/connectivity.txt`), not the wider internet; the "practice mode" is a simulation.
- Weeks 62–63 use the browser canvas, not Pillow/OpenCV: results differ from the desktop libraries. Very large photos (over 15 MB or 4,096 pixels a side) are refused. JPEG colour profiles and EXIF orientation are handled by the browser.
- Week 64's duplicate finder needs the student to choose the files or folder; it cannot scan a whole computer and never deletes. The "Choose a folder" button appears only where the browser supports folder picking; files can always be chosen.
- Currency weeks (43, 47) use fixed teaching rates, not live rates.
- The Foundation Program was tested in desktop Chrome (and the shared mobile/tablet viewports); Safari's replay-mode `input()` was tested in Chrome by forcing replay mode, not in Safari itself.

## Advanced Program

- Web Lab previews have no internet access by design. Live public APIs, GitHub Pages publishing and Flask servers from the PDF are taught with a labelled mock API, a simulated server inside the sandbox, and downloads; students need a computer (and, for GitHub, an adult and an account that meets GitHub’s 13+ rule) to publish for real.
- pandas, matplotlib, scikit-learn and joblib are not available in Python Lab. Module 4 builds the same ideas from scratch in standard-library Python with the library line shown in comments; charts are text charts. Colab can be used outside CodeLab to repeat the experiments.
- Week 68’s password hashing writes PBKDF2 out with `hmac` because the in-browser Python has no `hashlib.pbkdf2_hmac`; it is a teaching demo with 20,000 iterations, not a login system.
- Web Lab files, page data and the capstone plan are stored only in this browser; they do not sync between devices. Download the .zip and export the plan to keep a copy.
- A Web Lab project is limited to 200 KB of text files; binary files other than small SVG images are not supported.
- The capstone uses small, invented sample datasets unless the class supplies its own anonymous data.
