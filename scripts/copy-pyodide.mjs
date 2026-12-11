// Copies the pinned Pyodide runtime (CPython compiled to WebAssembly) from the
// "pyodide" npm package into public/pyodide so it is self-hosted with the app.
// No CDN is used: Python Lab loads these files from the same origin.
// Pyodide is MPL-2.0; its LICENSE is copied alongside. The files are not modified.
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules/pyodide');
const dest = join(root, 'public/pyodide');
// The core runtime files listed in Pyodide's "Downloading and deploying" guide (314.x).
const FILES = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json', 'package.json'];
if (!existsSync(src)) {
  console.error('node_modules/pyodide not found. Run npm ci first.');
  process.exit(1);
}
const pkg = JSON.parse(readFileSync(join(src, 'package.json'), 'utf8'));
rmSync(dest, { recursive: true, force: true });
// Versioned folder (public/pyodide/<version>/) so the files can be cached as immutable.
const out = join(dest, pkg.version);
mkdirSync(out, { recursive: true });
const manifest = { package: 'pyodide', version: pkg.version, license: pkg.license, files: {} };
let total = 0;
for (const f of FILES) {
  const from = join(src, f);
  if (!existsSync(from)) {
    console.error(`Missing Pyodide file ${f}. Is the pyodide version correct?`);
    process.exit(1);
  }
  copyFileSync(from, join(out, f));
  const size = statSync(from).size;
  total += size;
  manifest.files[f] = { size, sha256: createHash('sha256').update(readFileSync(from)).digest('hex') };
}
const lic = ['LICENSE', 'LICENSE.md'].map((n) => join(src, n)).find(existsSync);
if (lic) copyFileSync(lic, join(out, 'LICENSE'));
writeFileSync(join(out, 'VERSION.json'), JSON.stringify(manifest, null, 2));
console.log(`Copied Pyodide ${pkg.version} (${(total / 1e6).toFixed(1)} MB) to public/pyodide/${pkg.version}/`);
