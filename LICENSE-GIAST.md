# Licensing of Giast's own code and curriculum

This file describes the licence of the parts of Giast CodeLab that GIAST owns. It is kept separate from the third-party licences (`LICENSE`, `docs/THIRD_PARTY_NOTICES.md`). It is not legal advice; the open questions at the end need review by GIAST's lawyer.

## 1. Application code: AGPL-3.0-only

The Giast CodeLab application code (everything under `src/`, `scripts/`, `tests/`, `docker/`, `public/scratch/*.js|html|css`, and the build configuration) is © GIAST and is distributed under the **GNU Affero General Public License version 3 only** (`LICENSE`).

Reason: the app embeds and modifies the AGPL-3.0-only Scratch editor and serves it over a network as one program. Using the same licence for the whole program avoids a licence conflict and makes the AGPL §13 source offer simple.

## 2. Curriculum content: © GIAST

The lesson content in `content/` (text written for each of the 108 weeks, based on the GIAST curriculum PDFs *Logic Bloom* and *Young Innovators*), the extracted PDF text in `content/source/`, the teaching text in the six notebooks (`public/notebooks/`) and the original artwork in `scripts/starters/art.mjs` and `public/assets/starters/` are **© GIAST. All rights reserved unless GIAST decides otherwise.** The curriculum PDFs themselves are not included in this repository.

## 3. Open questions for GIAST (legal review)

1. Because the curriculum content lives in source files that are part of the program, distributing the program's Corresponding Source under AGPL-3.0 may be read as licensing that content under AGPL-3.0 too. If GIAST wants to keep the curriculum proprietary, options include moving the content into a separately licensed data package loaded at runtime, or choosing an explicit content licence (for example CC BY-NC-SA 4.0) and stating it here.
2. Whether GIAST wants the starter projects (`.sb3`) and notebooks to carry a Creative Commons licence so teachers and families may share them.
3. Copyright holder name and year to use in notices ("GIAST" is used as a placeholder).
