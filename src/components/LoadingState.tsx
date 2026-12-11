/**
 * One loading pattern for the labs and editors: a box that reserves the space
 * the editor will take (so nothing jumps), a spinner that stays still when
 * reduced motion is preferred, a text message screen readers announce, and an
 * error state with a Retry button instead of an endless spinner.
 */
export type LoadPhase = 'loading' | 'ready' | 'error' | 'retrying';

export function LoadingState({
  label,
  detail,
  minHeight = 240,
  error,
  onRetry,
  testId = 'loading-state',
  overlay = false,
}: {
  label: string;
  detail?: string;
  minHeight?: number | string;
  /** When set, the error message is shown instead of the spinner. */
  error?: string | null;
  onRetry?: () => void;
  testId?: string;
  /** Cover the area of an element that is loading underneath (Scratch). */
  overlay?: boolean;
}) {
  if (error)
    return (
      <div className={`loading-box loading-error${overlay ? ' overlay' : ''}`} style={{ minHeight }} role="alert" data-testid={testId} data-phase="error">
        <p>
          <strong>⚠ {error}</strong>
        </p>
        {onRetry && (
          <button type="button" className="btn primary" onClick={onRetry}>
            ↻ Try again
          </button>
        )}
      </div>
    );
  return (
    <div className={`loading-box${overlay ? ' overlay' : ''}`} style={{ minHeight }} role="status" aria-live="polite" data-testid={testId} data-phase="loading">
      <span className="spinner" aria-hidden="true" />
      <span className="loading-text">
        <strong>{label}</strong>
        {detail && <span className="small block">{detail}</span>}
      </span>
    </div>
  );
}
