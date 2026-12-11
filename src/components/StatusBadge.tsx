export function StatusBadge({ status }: { status?: 'not-started' | 'in-progress' | 'complete' }) {
  if (!status || status === 'not-started') return null;
  return <span className={`status-badge ${status}`}>{status === 'complete' ? '✓ Done' : '◐ Started'}</span>;
}
