import { useEffect, useId, useRef, type ReactNode } from 'react';
import type { ActivityStatus } from './types';

/** Deterministic pseudo-random generator so shuffles are stable for a given key. */
export function seededRandom(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/** Shuffle indices 0..n-1. Guarantees the result differs from the original order when n > 1. */
export function shuffledIndices(n: number, seed: string): number[] {
  const rnd = seededRandom(seed);
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (n > 1 && a.every((v, i) => v === i)) [a[0], a[1]] = [a[1], a[0]];
  return a;
}

export function Feedback({ kind, children }: { kind: 'good' | 'bad' | 'info'; children: ReactNode }) {
  return (
    <div className={`feedback feedback-${kind}`} role="status" aria-live="polite">
      <span aria-hidden="true">{kind === 'good' ? '✅ ' : kind === 'bad' ? '🔎 ' : 'ℹ️ '}</span>
      {children}
    </div>
  );
}

export function ActivityShell({
  title,
  prompt,
  children,
  actions,
  className = '',
}: {
  title: string;
  prompt: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`activity ${className}`}>
      <h4 className="activity-title">{title}</h4>
      <p className="activity-prompt">{prompt}</p>
      <div className="activity-body">{children}</div>
      {actions && <div className="activity-actions">{actions}</div>}
    </div>
  );
}

/** Report status changes upwards once, when they change. */
export function useReportStatus(status: ActivityStatus, onStatusChange: (s: ActivityStatus) => void) {
  const last = useRef<ActivityStatus | null>(null);
  useEffect(() => {
    if (last.current !== status) {
      last.current = status;
      if (status !== 'not-started') onStatusChange(status);
    }
  }, [status, onStatusChange]);
}

export function CodeLines({ lines, highlight, asCode = true }: { lines: string[]; highlight?: number; asCode?: boolean }) {
  return (
    <ol className={asCode ? 'code-lines blocks' : 'code-lines plain'}>
      {lines.map((l, i) => (
        <li key={i} className={i === highlight ? 'hl' : undefined}>
          <code>{l || ' '}</code>
        </li>
      ))}
    </ol>
  );
}

/**
 * A button that says why it is disabled. `reason` is computed by the activity
 * from its current state (e.g. "Answer 2 more questions first."); when it is
 * set the button is disabled and the reason is shown next to it and linked
 * with aria-describedby, so every learner knows what to do next.
 */
export function ReasonButton({
  reason,
  children,
  className = 'btn primary',
  onClick,
  testId,
}: {
  reason: string | null | false | undefined;
  children: ReactNode;
  className?: string;
  onClick: () => void;
  testId?: string;
}) {
  const id = useId();
  return (
    <>
      <button type="button" className={className} onClick={onClick} disabled={!!reason} aria-describedby={reason ? id : undefined} data-testid={testId}>
        {children}
      </button>
      {reason && (
        <span id={id} className="disabled-reason">
          {reason}
        </span>
      )}
    </>
  );
}

/** "Answer 3 more questions first." */
export function remainingReason(left: number, singular: string, plural: string, verb = 'Answer'): string | null {
  if (left <= 0) return null;
  return `${verb} ${left === 1 ? `1 more ${singular}` : `${left} more ${plural}`} first.`;
}
