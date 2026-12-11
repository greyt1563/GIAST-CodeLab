# Privacy and security

GIAST CodeLab is a static, front-end-only website. This page describes what happens to children's data and work, and the security limits of running student code in the browser. It is a technical description, not a legal opinion: **legal review (for example for COPPA and local data-protection law) is still required before public launch.** Having no login does not by itself make the site compliant with any law.

## No accounts, no tracking

- No sign-up, login, email address or name is asked for.
- No analytics, advertising, tracking pixels, cookies or third-party fonts.
- No backend, database, Vercel Function, Python API or cloud storage. On Vercel the site is served as static files only.

## Where work is stored

Everything is stored **only in the browser on that device**, in IndexedDB database `giast-codelab`:

| Store | Contents |
|---|---|
| `projects` | Scratch projects (`.sb3` bytes), one per lesson |
| `kv` | Activity answers, notes, lesson progress (including Foundation rubric self-checks, Git-simulation files and connection-check history), and Python code under keys `python:code:<slot>`; Advanced Program Web Lab files under `weblab:v1:code:<slot>`, each Web Lab page’s own `localStorage` under `weblab:v1:store:<slot>`, and the capstone plan under `advanced/capstone-planner:v1` |

Python code and Scratch projects are kept apart (different stores and keys); saving one can never overwrite the other (tested).

Stored work is lost if the browser's site data is cleared, in private windows, when the browser evicts data under storage pressure, or on another device. Students should download `.sb3`, `.py` and Web Lab `.zip` copies, and export their capstone plan. **My work** lists saved projects and programs, can download or delete each one, and "Clear all my data" deletes everything. Clearing site data in the browser settings does the same.

## Python runs in the browser

- Student Python runs in Pyodide (CPython compiled to WebAssembly) in a dedicated Web Worker on the student's device.
- **Student code is never sent to a server.** The browser tests record every request while Python runs and check that all are same-origin `GET`s of static files.
- The Python runtime is self-hosted under `/pyodide/314.0.8/`; no CDN is contacted.

## Web Lab (Advanced Program)

- Student HTML, CSS and JavaScript run in an `<iframe sandbox="allow-scripts allow-forms allow-modals">` loaded from `/sandbox/runner.html`, **without** `allow-same-origin`: the page has an opaque (`null`) origin, so it cannot read CodeLab, its IndexedDB, cookies or other lessons, and it cannot open pop-ups, navigate the top window or start downloads.
- `/sandbox/*` has its own Content-Security-Policy with `connect-src 'none'` and no external scripts, styles, fonts or images, so the preview has **no network access**. This is applied by `vercel.json`, the Nginx config and the Vite dev/preview servers, and checked by the browser tests.
- `fetch('https://api.example.com/…')` is answered **inside the sandbox** by CodeLab’s mock API (made-up sample data, labelled as such on the page and in the console). `example.com` is a domain reserved for examples. No real API is called and no API key is needed or allowed.
- The page’s `localStorage` is emulated inside the sandbox and saved per lesson in CodeLab’s own IndexedDB through `postMessage`; the parent accepts only well-formed string maps from its own preview frame. “Clear saved page data” removes it.
- Downloads (.zip) are made by the CodeLab page, not by student code.

## Foundation Program file tools (Weeks 62–64)

- **JPG → PNG converter and cartoonifier (Weeks 62–63)**: the chosen picture is read by the browser, drawn on a `<canvas>` and turned into a new PNG on the device. Nothing is uploaded and the original file is never changed. Files are checked before use: extension and type, the first bytes (a real JPG/PNG/WebP signature), a 15 MB size limit and a 4,096-pixel side limit. The result exists only until the page is left, unless the student downloads it.
- **Duplicate file finder (Week 64)**: the student chooses files or a folder with the browser’s own file picker (read-only access granted by the student). Each file is fingerprinted with SHA-256 (Web Crypto) in the browser. The report lists file names and paths **inside the chosen folder** only, can be downloaded as text, and is not stored. The tool cannot delete, move or change files: the browser gives it no such permission and the code has no such feature.
- **Git simulation (Week 35)**: a pretend repository saved in this browser. Nothing is sent to GitHub.
- **Internet connection check (Week 61)**: on the student’s click, the page requests `/connectivity.txt` from the same CodeLab site (no cookies, no data sent, 5-second timeout). No other host is contacted. “Practice mode” is a local simulation and is labelled as such.

## Isolation of student code, and its limits

Student code is treated as untrusted. Layers:

1. **Web Worker + WebAssembly.** Python has no access to the page's `window`, `document`, DOM, cookies, `localStorage`, or the React app. It runs on another thread.
2. **Worker hardening.** After Pyodide loads, the worker removes `fetch`, `XMLHttpRequest`, `WebSocket`, `WebTransport`, `EventSource`, `indexedDB`, `caches`, `importScripts`, `BroadcastChannel`, `Worker`, `SharedWorker`, `RTCPeerConnection`, `cookieStore` and `Request` from its own global scope. Pyodide's `js` module (which lets Python reach the worker's JavaScript globals) therefore finds no network or storage APIs.
3. **Content-Security-Policy** (Vercel `vercel.json` and Docker `docker/security-headers.conf`): `default-src 'self'`; `connect-src 'self' data: blob: https://cdn.assets.scratch.mit.edu`; `script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'`; `worker-src 'self' blob:`; `frame-ancestors 'self'`; `object-src 'none'`. Even if a script ran inside the worker, it could only contact this site and the Scratch asset host.
4. **Narrow bridge.** The Python-to-page channels are: turtle drawing commands and CodeLab Browser GUI window snapshots, both as JSON text, `input()` prompts, and a content-free "this program uses turtle" signal. The page validates every command and snapshot (numbers must be finite, colours must be CSS names or `#hex`, unknown commands and widget types are ignored) and renders all text from Python as text, never as HTML. Page-to-Python messages are limited to answers for `input()` (at most 2,000 characters) and GUI events (clicks, keys, typed text, timers) for widgets that exist.
5. **Bounded resources.** 5-second run limit (per GUI callback for app windows; time waiting for an `input()` answer is not counted), 50,000 characters of output, 200,000 drawing commands, 100 KB programs. On timeout, Stop or output flood the worker is **terminated** and replaced.
6. **No shell, subprocess, sockets or host file system.** Pyodide has none; its file system is in memory and disappears with the worker.

Limitations to be honest about:

- A Web Worker is not a perfect security boundary. Browser bugs, or a future Pyodide change, could weaken it. Keep Pyodide pinned and update deliberately.
- `'unsafe-eval'` is in the CSP because the Scratch editor's bundled libraries need it; it also applies to the Python worker. The network restrictions above still apply.
- Student code can use a lot of CPU or memory for up to 5 seconds (memory is capped by the browser's WebAssembly limits). It cannot affect other users: it only runs on that student's device.
- Python can post messages to the page through Pyodide's `js` module (`postMessage`). The page ignores anything that is not a known, valid message.
- Same-origin static files (for example the app's own JavaScript) can still be fetched by the page; there is nothing secret on the site.

## Cross-origin isolation (COOP/COEP)

The site sends `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: credentialless` so that browsers which support it give the page `SharedArrayBuffer`, used only to pass `input()` answers to the Python worker. Effects:

- Cross-origin pages cannot keep a reference to a CodeLab window (`window.opener` is cut), which is stricter than before.
- Cross-origin subresources (only the optional Scratch asset host) are fetched **without cookies**. They still load: the Scratch editor browser tests pass with these headers. The Scratch media library (external CDN) was not re-tested.
- In browsers without `credentialless` support (Safari), the page is simply not isolated and `input()` falls back to replay mode. Nothing else changes.

The shared memory is a small fixed buffer between the page and its own worker; it carries no data from other sites.

## Other services

- **Scratch asset library:** opening a Scratch costume/sound/sprite library loads images and sounds from `cdn.assets.scratch.mit.edu` (Scratch Foundation). Deployers can turn this off (see `docs/DEPLOYMENT.md`).
- **Google Colab (optional):** Weeks 58–63 still offer Colab notebooks as downloads. Opening Colab is the student's choice and Google's terms apply. Python Lab does not need it.

## Hosting

On Vercel, the platform keeps standard request logs (IP address, URL, time) for operating the service, as any web host does. The app itself adds no logging. Check the Vercel account's data-processing terms as part of the legal review.
