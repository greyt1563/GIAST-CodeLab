import { useEffect, useRef, type ReactNode } from 'react';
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
