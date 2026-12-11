/**
 * Google Colab links.
 *
 * Colab can open a notebook directly only from a public GitHub repository
 * (https://colab.research.google.com/github/<owner>/<repo>/blob/<branch>/<path>)
 * or from Google Drive. GIAST CodeLab has no backend, so by default students
 * download the .ipynb file and upload it in Colab (File → Upload notebook).
 *
 * If GIAST publishes the notebooks in a public GitHub repository, set
 * VITE_COLAB_GITHUB_PATH at build time, e.g. "giast/codelab/blob/main/public/notebooks",
 * and every lesson gets a direct "Open in Colab" link.
 */
export const COLAB_HOME = 'https://colab.research.google.com/';

/** Build a direct Colab URL for a notebook hosted on GitHub, or null when not configured / invalid. */
export function colabGithubUrl(notebook: string, githubPath: string | undefined): string | null {
  if (!githubPath) return null;
  const clean = githubPath.trim().replace(/^https?:\/\/github\.com\//, '').replace(/^\/+|\/+$/g, '');
  // owner/repo/blob/branch[/dir...]
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/blob\/[A-Za-z0-9_./-]+$/.test(clean)) return null;
  if (!/^[a-z0-9-]+\.ipynb$/.test(notebook)) return null;
  return `${COLAB_HOME}github/${clean}/${notebook}`;
}

export function configuredColabUrl(notebook: string): string | null {
  return colabGithubUrl(notebook, import.meta.env.VITE_COLAB_GITHUB_PATH as string | undefined);
}
