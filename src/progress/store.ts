/**
 * The learner record in IndexedDB (kv "learner:v1") with an in-memory copy
 * that React reads through useLearner(). All changes go through update(),
 * which applies a pure function from model.ts and queues one write at a time.
 *
 * Failure handling:
 *  - storage unavailable (private mode, blocked): progress works for this visit
 *    only and the UI says so; nothing is thrown at the learner.
 *  - a stored record that cannot be read is copied to
 *    "learner:v1:corrupt:<time>" before a fresh record is started, and the
 *    v1.3.0 lesson progress is migrated again, so completions are not lost.
 *  - a failed write (for example a full disk) is reported and retried on the next change.
 */
import { useSyncExternalStore } from 'react';
import { kvGet, kvKeys, kvSet } from '../storage/db';
import {
  completeLesson,
  completePart,
  emptyLearner,
  LEARNER_KEY,
  localDate,
  mergeLearners,
  migrateLegacy,
  parseLearner,
  programRun,
  setCriteria,
  visitLesson,
  type Completion,
  type LearnerState,
  type LegacyProgress,
  type LessonPart,
} from './model';
import { factsFor, moduleIndex } from './tags';

export type StoreStatus = 'loading' | 'ready' | 'unavailable';

interface Snapshot {
  state: LearnerState;
  status: StoreStatus;
  /** A problem the learner should know about (storage blocked, a write failed, a record was unreadable). */
  problem: string | null;
}

let snap: Snapshot = { state: emptyLearner(), status: 'loading', problem: null };
const listeners = new Set<() => void>();
let loading: Promise<void> | null = null;
let writing: Promise<void> = Promise.resolve();
/** Changes made before the stored record finished loading; replayed on top of it. */
let early: ((s: LearnerState) => LearnerState)[] = [];
let channel: BroadcastChannel | null = null;

const emit = () => listeners.forEach((l) => l());
const set = (patch: Partial<Snapshot>) => {
  snap = { ...snap, ...patch };
  emit();
};

/** Clock hooks so tests can control "now" (and therefore today's date). */
export const clock = { now: () => Date.now(), today: () => localDate(Date.now()) };

async function readLegacy(): Promise<Record<string, LegacyProgress>> {
  const keys = (await kvKeys()).filter((k) => k.startsWith('progress/'));
  const out: Record<string, LegacyProgress> = {};
  for (const k of keys) {
    const v = await kvGet<LegacyProgress>(k).catch(() => undefined);
    if (v && typeof v === 'object') out[k.slice('progress/'.length)] = v;
  }
  return out;
}

async function load(): Promise<void> {
  try {
    const raw = await kvGet<unknown>(LEARNER_KEY);
    const parsed = parseLearner(raw);
    let problem: string | null = null;
    if (!parsed.ok) {
      await kvSet(`${LEARNER_KEY}:corrupt:${clock.now()}`, raw).catch(() => undefined);
      problem = 'Your saved stars and badges could not be read, so they were reset. Your finished lessons were kept.';
    }
    let state = parsed.state;
    if (!state.migratedAt || !parsed.ok) state = migrateLegacy(state, await readLegacy(), clock.now());
    for (const fn of early) state = fn(state);
    early = [];
    snap = { state, status: 'ready', problem };
    emit();
    if (state !== parsed.state || !parsed.ok) queueWrite();
  } catch (e) {
    let state = snap.state;
    for (const fn of early) state = fn(state);
    early = [];
    set({ state, status: 'unavailable', problem: `Progress cannot be saved in this browser (${(e as Error).message}). It will be kept until you close this page.` });
  }
}

function queueWrite() {
  if (snap.status === 'unavailable') return;
  writing = writing
    .then(() => kvSet(LEARNER_KEY, snap.state))
    .then(() => {
      if (snap.problem?.startsWith('Saving progress failed')) set({ problem: null });
      channel?.postMessage('changed');
    })
    .catch((e: unknown) => set({ problem: `Saving progress failed: ${(e as Error)?.message ?? 'storage error'}. Download your work from My Work to keep it safe.` }));
}

export function ensureLoaded(): Promise<void> {
  if (!loading) {
    loading = load();
    if (typeof BroadcastChannel !== 'undefined' && !channel) {
      try {
        channel = new BroadcastChannel('giast-learner');
        channel.onmessage = () => void reloadLearner();
      } catch {
        channel = null;
      }
    }
  }
  return loading;
}

/** Apply a change. Before the record has loaded, the change is remembered and replayed after loading. */
export function update(fn: (s: LearnerState) => LearnerState): void {
  void ensureLoaded();
  if (snap.status === 'loading') {
    early.push(fn);
    set({ state: fn(snap.state) });
    return;
  }
  const next = fn(snap.state);
  if (next === snap.state) return;
  set({ state: next });
  queueWrite();
}

/** Read the record again (after My Work deletes data, an import, or a change in another tab). */
export function reloadLearner(): Promise<void> {
  loading = load();
  return loading;
}

/** Wait for pending writes (tests and before a backup). */
export const flushLearner = () => writing;

export function getLearner(): Snapshot {
  return snap;
}

/** Test helper: forget the in-memory record. */
export function resetLearnerForTests(): void {
  snap = { state: emptyLearner(), status: 'loading', problem: null };
  loading = null;
  early = [];
  writing = Promise.resolve();
}

export function useLearner(): Snapshot {
  void ensureLoaded();
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => snap,
    () => snap,
  );
}

/* ---------- actions used by pages and labs ---------- */

export function markLessonComplete(lessonId: string, parts: LegacyProgress | undefined, how: Completion['how']): void {
  const lesson = factsFor(lessonId);
  if (!lesson) return;
  update((s) => completeLesson(s, { lesson, parts, how, now: clock.now(), today: clock.today(), modules: moduleIndex() }));
}

export function markPartComplete(lessonId: string, part: LessonPart): void {
  update((s) => completePart(s, lessonId, part, clock.now(), clock.today()));
}

export function reportProgramRun(opts: { code?: string; language: 'python' | 'javascript' | 'html' | 'scratch'; lessonId?: string }): void {
  update((s) => programRun(s, opts, clock.now(), clock.today()));
}

export function rememberVisit(courseId: string, lessonId: string): void {
  update((s) => visitLesson(s, courseId, lessonId, clock.now()));
}

export function saveCriteria(lessonId: string, ticks: number[]): void {
  update((s) => setCriteria(s, lessonId, ticks));
}

export const isComplete = (s: LearnerState, lessonId: string) => !!s.completions[lessonId];

/** Merge a validated learner record (from a backup) into this device's record. Nothing is removed. */
export function mergeLearnerFromBackup(other: LearnerState): void {
  update((s) => mergeLearners(s, other));
}
