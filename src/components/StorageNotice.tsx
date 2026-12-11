/** The browser-storage warning shown wherever work is saved. */
export function StorageNotice({ compact = false, file = '.sb3' }: { compact?: boolean; file?: '.sb3' | '.py' | '.zip' }) {
  return (
    <div className="storage-notice" role="note">
      <strong>⚠️ Your work is saved only in this browser on this device.</strong>{' '}
      {compact
        ? `Clearing browser data, private windows or a different device will lose it. Use “Download ${file}” to keep a safe copy.`
        : `It is not uploaded anywhere. Clearing browsing data, using a private window, browser storage limits or switching device can remove it. The reliable way to keep a project is to download it (“Download ${file}”) and keep the file safe.`}
    </div>
  );
}
