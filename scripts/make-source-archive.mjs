// Builds dist/source/giast-codelab-source.zip: the Corresponding Source of this
// site (AGPL-3.0 section 13), offered on the /source page of the running app.
// Contains everything needed to rebuild the site, minus installed packages and
// generated output (node_modules, dist, public/scratch/gui), which `npm ci` and
// `npm run build` recreate exactly from package-lock.json.
//
// Optional: INCLUDE_UPSTREAM_SOURCE=1 also downloads (npm pack) every AGPL
// package at the locked version into dist/source/upstream/, so the upstream
// source is served from the same server too (about 200 MB; needs network).
import JSZip from 'jszip';
import { readdirSync, readFileSync, statSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'dist/source');
const EXCLUDE_DIRS = new Set(['node_modules', 'dist', '.git', '.vercel', 'test-results', 'playwright-report', 'coverage', '.vite', '__pycache__', '.ipynb_checkpoints', '.pytest_cache']);
const EXCLUDE_PATHS = ['public/scratch/gui', 'public/pyodide'];
const EXCLUDE_FILE = (n) => /^\.env(\.|$)/.test(n) && n !== '.env.example' || /\.(log|zip|tgz)$/.test(n) || n === '.DS_Store';

export function collectSourceFiles(base = root) {
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      const rel = relative(base, p).split(sep).join('/');
      const st = statSync(p);
      if (st.isDirectory()) {
        if (EXCLUDE_DIRS.has(name) || EXCLUDE_PATHS.includes(rel)) continue;
        walk(p);
      } else if (!EXCLUDE_FILE(name)) files.push(rel);
    }
  };
  walk(base);
  return files.sort();
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (!existsSync(join(root, 'dist'))) { console.error('Run vite build first (dist/ missing).'); process.exit(1); }
  mkdirSync(outDir, { recursive: true });
  const zip = new JSZip();
  const files = collectSourceFiles();
  for (const f of files) zip.file(`giast-codelab/${f}`, readFileSync(join(root, f)), { date: new Date('2026-01-01T00:00:00Z') });
  const buf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 9 } });
  writeFileSync(join(outDir, 'giast-codelab-source.zip'), buf);
  console.log(`Source archive: ${files.length} files, ${(buf.length / 1e6).toFixed(2)} MB -> dist/source/giast-codelab-source.zip`);
  if (process.env.INCLUDE_UPSTREAM_SOURCE === '1') {
    const inv = JSON.parse(readFileSync(join(root, 'public/licenses/inventory.json'), 'utf8'));
    mkdirSync(join(outDir, 'upstream'), { recursive: true });
    for (const p of inv.agpl) {
      execFileSync('npm', ['pack', `${p.name}@${p.version}`, '--pack-destination', join(outDir, 'upstream')], { stdio: 'inherit' });
    }
  }
}
