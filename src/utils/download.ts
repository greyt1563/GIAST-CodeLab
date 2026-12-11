/** Trigger a browser download of a Blob. Nothing is uploaded anywhere. */
export function downloadBlob(fileName: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(fileName: string, text: string): void {
  downloadBlob(fileName.replace(/[\\/:*?"<>|]/g, '-'), new Blob([text], { type: 'text/plain;charset=utf-8' }));
}

/** Resolve a path under the app's base URL (works when deployed under a sub-path). */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}
