# Third-party notices

Giast CodeLab is built on open-source software. This file lists the main third-party components, their licences and the notices they require. The complete, machine-generated list of every production npm package (526 packages, with licence and source repository) is in [`LICENSE_INVENTORY.md`](LICENSE_INVENTORY.md); a CycloneDX SBOM is in [`sbom.cyclonedx.json`](sbom.cyclonedx.json). Both are regenerated with `npm run sbom`.

Nothing in this file is a legal opinion, and compliance has not been independently certified. Items that need review by a lawyer are listed at the end.

## 1. Scratch 3.0 editor (AGPL-3.0-only)

| Package | Version | Licence | Source |
|---|---|---|---|
| @scratch/scratch-gui | 16.0.1 | AGPL-3.0-only | https://github.com/scratchfoundation/scratch-editor |
| @scratch/scratch-vm | 16.0.1 | AGPL-3.0-only | https://github.com/scratchfoundation/scratch-editor |
| @scratch/scratch-render | 16.0.1 | AGPL-3.0-only | https://github.com/scratchfoundation/scratch-editor |
| @scratch/scratch-paint | 16.0.1 | AGPL-3.0-only | https://github.com/scratchfoundation/scratch-editor |
| @scratch/scratch-svg-renderer | 16.0.1 | AGPL-3.0-only | https://github.com/scratchfoundation/scratch-editor |
| @scratch/scratch-storage | 16.0.1 | AGPL-3.0-only | https://github.com/scratchfoundation/scratch-editor |
| @scratch/task-herder | 16.0.1 | AGPL-3.0-only | https://github.com/scratchfoundation/scratch-editor |
| scratch-audio | 2.0.276 | AGPL-3.0-only | https://github.com/scratchfoundation/scratch-audio |
| scratch-l10n | 6.2.20 | AGPL-3.0-only | https://github.com/scratchfoundation/scratch-l10n |
| scratch-parser | 6.0.1 | AGPL-3.0-only | https://github.com/scratchfoundation/scratch-parser |
| scratch-sb1-converter | 2.0.286 | AGPL-3.0-only | https://github.com/scratchfoundation/scratch-sb1-converter |

The licences above were read from each installed package's `package.json` (`npm ls`/`package-lock.json`), not assumed.

**How it is used.** `scripts/copy-scratch-gui.mjs` copies the published standalone build (`dist/`) of `@scratch/scratch-gui` into `public/scratch/gui/`, together with its `LICENSE` and `TRADEMARK` files, and serves it in a same-origin iframe (`public/scratch/editor.html`).

**Modification notice (AGPL-3.0 §5).** The copied `scratch-gui-standalone.js` is modified in one place: the webpack public path assignment `__webpack_require__.p="/"` is replaced with `(globalThis.GIAST_SCRATCH_PUBLIC_PATH||"/")` so the editor can be served from a sub-folder. No other Scratch code is changed. The change is made at build time by `scripts/copy-scratch-gui.mjs`, which is part of the source offered to users. `public/scratch/gui/VERSION.json` records the package, version and the modification.

**Corresponding source (AGPL-3.0 §13).** Every page of the app links to `/source`, which offers:
- `source/giast-codelab-source.zip`, built from the exact source of the deployed version (`scripts/make-source-archive.mjs`, run by `npm run build`);
- the exact AGPL package versions with links to their npm tarballs (which contain `src/`) and upstream repositories (`public/licenses/inventory.json`);
- optionally (`INCLUDE_UPSTREAM_SOURCE=1` at build time), the npm tarballs of every AGPL package served from the same server.

**Scratch trademarks.** From `@scratch/scratch-gui/TRADEMARK`: "The Scratch trademarks, including the Scratch name, logo, the Scratch Cat, Gobo, Pico, Nano, Tera and Giga graphics (the "Marks"), are property of the Scratch Foundation. Marks may not be used to endorse or promote products derived from this software without specific prior written permission." Giast CodeLab uses the word "Scratch" only to say which editor is embedded, states that it is not made, endorsed or supported by the Scratch Foundation or MIT (footer and About page), and does not use the Scratch logo or Scratch Cat in its own branding. All starter-project art in `public/assets/starters` is original (`scripts/starters/art.mjs`). The Scratch Cat appears only where the unmodified editor shows it (its default "new project").

**Scratch editor fonts** (`scratch-render-fonts` 1.0.260, bundled inside the editor build): package licence Apache-2.0 (`LICENSE.txt`); the font files are distributed under their own licences, including the SIL Open Font License 1.1 (`OFL.txt`).

## 2. Application libraries (shipped to the browser)

| Package | Version | Licence |
|---|---|---|
| react, react-dom | 18.3.1 | MIT |
| react-router, react-router-dom | 7.18.7 | MIT |
| jszip | 3.10.2 | MIT OR GPL-3.0-or-later (used under MIT) |

MIT licence notice (React, React Router): "Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction ... THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND." The full texts are in each package's `LICENSE` file in `node_modules` after `npm ci`, and are listed in `LICENSE_INVENTORY.md`. Copyright: React and React DOM © Meta Platforms, Inc. and affiliates; React Router © React Training LLC, Remix Software Inc. and Shopify Inc.; JSZip © Stuart Knightley and contributors.

The Scratch editor build itself bundles many further packages (Blockly fork, TensorFlow.js models used by the video-sensing extension, and others). They are installed as production dependencies of `@scratch/scratch-gui` and therefore appear in `LICENSE_INVENTORY.md` with their declared licences.

## 2a. Python Lab (added in the Python Lab release)

| Component | Version | Licence | Source | How it is used |
|---|---|---|---|---|
| pyodide (CPython 3.14.2 compiled to WebAssembly, with the Python standard library) | 314.0.8 (pinned exactly) | MPL-2.0 (Pyodide); the bundled CPython and its standard library are under the PSF License Agreement (Python-2.0) | https://github.com/pyodide/pyodide | `scripts/copy-pyodide.mjs` copies the unmodified runtime files (`pyodide.mjs`, `pyodide.asm.mjs`, `pyodide.asm.wasm`, `python_stdlib.zip`, `pyodide-lock.json`, `package.json`) into `public/pyodide/314.0.8/`, served from the same origin. `VERSION.json` there records the SHA-256 of each file. |
| codemirror, @codemirror/* (state, view, commands, language, lang-python, autocomplete, search, lint) and @lezer/* | 6.x (locked in package-lock.json) | MIT | https://github.com/codemirror | The Python code editor, bundled by Vite into the lazily loaded `PythonWorkspace` chunk. |
| crelt, style-mod, w3c-keyname (CodeMirror dependencies) | locked | MIT | npm | Bundled with the editor. |

MPL-2.0 is a file-level copyleft licence: GIAST CodeLab serves the Pyodide files unchanged, and their source is available from the Pyodide repository and the npm tarball listed in `public/licenses/inventory.json`. If Pyodide files are ever modified, those files must be made available under MPL-2.0. The Python Software Foundation licence notice for CPython: "Copyright (c) 2001 Python Software Foundation. All Rights Reserved." (see https://docs.python.org/3/license.html).

The browser turtle module (`src/python/py/turtle.py`) is original GIAST CodeLab code written for this project. It implements the public API of Python's standard `turtle` module; it does not copy CPython's `turtle.py` (the circle-step formula follows the documented behaviour of `turtle.circle`).

## 2b. GIAST logo

`public/brand/` holds the official GIAST logo supplied by GIAST (`giast-logo-original.jpg`, unchanged, SHA-256 `8780dd9fd7e8359c84fa7477363bed4a77ab872b0bebb2d26d89d6495e8ee065`) and web copies made from it. The logo is GIAST's own mark and is **not** covered by the AGPL-3.0 licence of the software. See `public/brand/README.md`.

## 3. Build and test tools (not shipped)

Vite, TypeScript, Vitest, Testing Library, jsdom, fake-indexeddb and Playwright are development dependencies only. They are used to build and test the site and are not part of what browsers download. Their licences are MIT or Apache-2.0 (see each package).

## 4. Python notebooks (Weeks 58-63)

The notebooks install **ColabTurtlePlus 2.2.1** (MIT licence, © Larry Riddle, https://pypi.org/project/ColabTurtlePlus/) from PyPI inside Google Colab with `pip`. Giast CodeLab does not redistribute it. Google Colab is a Google service with its own terms; it is not part of this software.

## 5. Giast's own code and curriculum

See [`../LICENSE-GIAST.md`](../LICENSE-GIAST.md): the application code is distributed under AGPL-3.0-only; the curriculum text derived from the GIAST PDFs, the original artwork and the notebooks' teaching text are © GIAST, with the open questions listed there.

## 6. Matters requiring legal review

1. Confirm that serving the app over a network with the `/source` page (source ZIP of the exact build + links to the exact upstream AGPL packages) satisfies AGPL-3.0 §13 for GIAST's deployment, or whether the upstream tarballs should always be served from GIAST's own server (`INCLUDE_UPSTREAM_SOURCE=1`).
2. Confirm the licence GIAST wants for its curriculum content, given that the lesson text lives in source files that are offered under AGPL-3.0 (see `LICENSE-GIAST.md`).
3. Confirm that the descriptive use of the name "Scratch" and the non-endorsement statements are acceptable under the Scratch Foundation's trademark policy, and whether the default Scratch Cat in "New project" needs any extra notice.
4. Review the 15 packages flagged in `LICENSE_INVENTORY.md` (no licence field in `package.json`, a non-SPDX value such as "BSD" or "Apache 2.0", or CC-BY-3.0 data in `spdx-exceptions`).
5. The optional Scratch media library loads from `cdn.assets.scratch.mit.edu` (Scratch Foundation servers). Check that the Scratch Foundation's terms allow this use by a third-party deployment, or mirror/disable it (`public/scratch/config.js`).
