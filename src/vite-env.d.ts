/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_COLAB_GITHUB_PATH?: string;
  readonly VITE_SOURCE_URL?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** Pinned Pyodide version, injected by vite.config.ts. */
declare const __PYODIDE_VERSION__: string;
