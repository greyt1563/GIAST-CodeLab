/** Messages between the Python Lab page and its Web Worker. */

export interface RunOk {
  ok: true;
  /** Notebook cells only: the value of a last line that is just an expression, as Python shows it. */
  value?: string;
  /** True when the program opened a CodeLab browser GUI window (tkinter-style) that is still open. */
  gui?: boolean;
  /** True when the program used the turtle module (imported it or drew with it). */
  turtle?: boolean;
}
export interface RunError {
  ok: false;
  type: string;
  message: string;
  line: number | null;
  traceback: string;
  /** Set when the program opened a GUI window before the error. */
  gui?: boolean;
  /** Set when the program used the turtle module before the error. */
  turtle?: boolean;
}
/**
 * Replay mode only (browsers without cross-origin isolation): the program
 * reached input() and no answer was queued. The page asks the student and runs
 * the program again with the answers so far.
 */
export interface RunNeedsInput {
  ok: false;
  type: '__giast_need_input__';
  prompt: string;
  message: string;
  line: null;
  traceback: '';
}
export type RunResult = RunOk | RunError | RunNeedsInput;

export interface RunOptions {
  /** Answers already given to input(), in order (replay mode). */
  answers?: string[];
  /** Number of output characters already shown, which a replay must not print again. */
  skipChars?: number;
  /** Seed for the random module so a replay makes the same choices. */
  seed?: number;
  /**
   * Notebook: the id of the cell. Cells share their variables; without it a
   * program runs on its own. Tracebacks name the cell "<cell-ID>".
   */
  cell?: number;
  /** Notebook: the run number of the cell (1, 2, 3 …), reported back with the app window it opens. */
  run?: number;
}

/** A GUI event from the page to the running program. */
export type GuiEvent =
  | { kind: 'command'; widget: number }
  | { kind: 'key'; keysym: string; char: string }
  | { kind: 'click'; widget: number; x: number; y: number }
  | { kind: 'select'; widget: number; index: number }
  | { kind: 'close' };

export type MainToWorker =
  | { type: 'init'; indexURL: string; outputLimit: number; inputBuffer?: SharedArrayBuffer; interruptBuffer?: SharedArrayBuffer }
  | { type: 'run'; id: number; code: string; options?: RunOptions }
  | { type: 'gui-input'; widget: number; value: string }
  | { type: 'gui-event'; event: GuiEvent };

export type WorkerToMain =
  | { type: 'ready'; loadMs: number; version: string }
  | { type: 'init-error'; message: string }
  | { type: 'stdout'; text: string }
  | { type: 'stderr'; text: string }
  | { type: 'turtle'; json: string }
  /** The running program imported (or drew with) the turtle module. Sent once per run, as soon as it happens. */
  | { type: 'turtle-used' }
  | { type: 'gui'; json: string }
  | { type: 'input-request'; prompt: string }
  | { type: 'cb-start' }
  | { type: 'cb-end'; open: boolean }
  | { type: 'output-limit'; limit: number }
  | { type: 'done'; id: number; result: RunResult; ms: number };

/** Layout of the shared input buffer (when the page is cross-origin isolated). */
export const INPUT_BUFFER_BYTES = 64 * 1024;
export const INPUT_HEADER_BYTES = 8; // Int32 state + Int32 byte length
export const INPUT_STATE_WAITING = 0;
export const INPUT_STATE_ANSWERED = 1;
export const INPUT_STATE_CANCELLED = 2;
export const INPUT_MAX_CHARS = 2_000;
