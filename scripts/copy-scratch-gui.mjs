// Copies the official @scratch/scratch-gui standalone build into public/scratch/gui
// so that Nginx can serve it as static files. Source maps and the non-standalone
// bundle are skipped to keep the image small.
//
// MODIFICATION NOTICE (AGPL-3.0 section 5): the copied scratch-gui-standalone.js is
// modified in exactly one place: the webpack public path `"/"` is replaced with a
// value read at runtime from `window.GIAST_SCRATCH_PUBLIC_PATH`, so the editor's
// static assets and chunks can be served from a sub-folder. No other code is changed.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules/@scratch/scratch-gui/dist');
const dest = join(root, 'public/scratch/gui');
if (!existsSync(src)) {
  console.error('scratch-gui dist not found. Run npm install first.');
  process.exit(1);
}
const pkg = JSON.parse(readFileSync(join(root, 'node_modules/@scratch/scratch-gui/package.json'), 'utf8'));
rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });
cpSync(src, dest, {
  recursive: true,
  filter: (p) => !p.endsWith('.map') && !/[\\/]types([\\/]|$)/.test(p) && !/[\\/]scratch-gui\.js(\.LICENSE\.txt)?$/.test(p),
});
const bundlePath = join(dest, 'scratch-gui-standalone.js');
let bundle = readFileSync(bundlePath, 'utf8');
const re = /(__(?:nested_)?webpack_require(?:_\d+)?__)\.p="\/"/g;
const matches = bundle.match(re) || [];
if (matches.length < 1 || matches.length > 4) {
  console.error(`Unexpected number of webpack public path assignments (${matches.length}). Scratch GUI version may have changed.`);
  process.exit(1);
}
bundle = bundle.replace(re, '$1.p=(globalThis.GIAST_SCRATCH_PUBLIC_PATH||"/")');
console.log(`Patched ${matches.length} webpack public path assignment(s).`);
writeFileSync(bundlePath, bundle);
cpSync(join(root, 'node_modules/@scratch/scratch-gui/LICENSE'), join(dest, 'LICENSE'));
cpSync(join(root, 'node_modules/@scratch/scratch-gui/TRADEMARK'), join(dest, 'TRADEMARK'));
writeFileSync(join(dest, 'VERSION.json'), JSON.stringify({ package: pkg.name, version: pkg.version, license: pkg.license, modified: 'webpack public path made configurable (see scripts/copy-scratch-gui.mjs)' }, null, 2));
const size = (dir) => readdirSync(dir).reduce((s, f) => { const p = join(dir, f); const st = statSync(p); return s + (st.isDirectory() ? size(p) : st.size); }, 0);
console.log(`Copied ${pkg.name}@${pkg.version} (${pkg.license}) to public/scratch/gui (${(size(dest) / 1e6).toFixed(1)} MB)`);
