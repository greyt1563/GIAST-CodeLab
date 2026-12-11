/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';

// Python Lab loads Pyodide from /pyodide/<version>/ (copied by scripts/copy-pyodide.mjs).
const PYODIDE_VERSION = JSON.parse(readFileSync(new URL('./node_modules/pyodide/package.json', import.meta.url), 'utf8')).version as string;

// BASE_PATH lets GIAST deploy under a sub-path such as /codelab/ (must start and end with "/").
const base = process.env.BASE_PATH || '/';

// Cross-origin isolation (same headers as vercel.json) lets Python Lab's input() wait on a SharedArrayBuffer.
const isolation = { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'credentialless' };

// The Web Lab preview runner gets the same sandbox CSP locally as on Vercel (read from vercel.json),
// so the dev server and Playwright tests check the real policy (no network, inline scripts only there).
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
const sandboxCsp = vercel.headers.find((h) => h.source === '/sandbox/(.*)')?.headers.find((h) => h.key === 'Content-Security-Policy')?.value ?? "default-src 'none'";
function sandboxHeaders(): Plugin {
  // Returns nothing: a function returned from configureServer would run as a post-middleware hook.
  const use = (server: { middlewares: { use(fn: (req: { url?: string }, res: { setHeader(k: string, v: string): void }, next: () => void) => void): unknown } }): void => {
    server.middlewares.use((req, res, next) => {
      if ((req.url ?? '').startsWith(`${base}sandbox/`)) res.setHeader('Content-Security-Policy', sandboxCsp);
      next();
    });
  };
  return { name: 'codelab-sandbox-headers', configureServer: use, configurePreviewServer: use };
}

export default defineConfig({
  base,
  server: { headers: isolation },
  preview: { headers: isolation },
  plugins: [react(), sandboxHeaders()],
  define: { __PYODIDE_VERSION__: JSON.stringify(PYODIDE_VERSION) },
  worker: { format: 'es' },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1500,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['tests/unit/**/*.test.{ts,tsx}', 'tests/integration/**/*.test.{ts,tsx}', 'tests/curriculum/**/*.test.{ts,tsx}', 'tests/python/**/*.test.{ts,tsx}'],
    // CSS stays unprocessed in tests, except the Web Lab project files read as raw text (otherwise they load as empty strings).
    css: { include: [/content[\\/]advanced[\\/]web[\\/]/] },
  },
});
