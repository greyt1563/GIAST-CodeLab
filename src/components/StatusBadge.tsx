export function StatusBadge({ status, stars }: { status?: 'not-started' | 'in-progress' | 'complete'; stars?: number }) {
  if (!status || status === 'not-started') return <span className="status-badge not-started">Not started</span>;
  if (status === 'complete')
    return (
      <span className="status-badge complete">
        ✓ Completed{stars ? <span aria-label={`${stars} of 3 stars`}> {'★'.repeat(stars)}</span> : null}
      </span>
    );
  return <span className="status-badge in-progress">◐ In progress</span>;
}
