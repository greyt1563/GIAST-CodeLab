/**
 * Shared pieces for the GIAST Foundation Program lesson content
 * (content/foundation/grade-1.ts … grade-4.ts).
 * Source: Foundation_Program_Presentation.pdf (see content/source/foundation.pdf-extract.json).
 * Every Python starter and solution here is run by tests/python/foundation-starters.test.ts.
 */
import type { PythonEnvironment } from '../../src/courses/types';

export const PY_STEPS = [
  'Read the starter program in the editor. Lines starting with # are comments: Python skips them.',
  'Press ▶ Run (or Ctrl+Enter). When the program asks a question, type your answer in the box under the output and press Enter.',
  'Change one thing, run again and compare the output with what you predicted.',
  'Do the "YOUR TURN" task written in the comments.',
  'Your code saves in this browser automatically. Use ⬇ Download .py to keep a copy or open it in VS Code later.',
];

export const GUI_STEPS = [
  'Read the starter program. It uses tkinter, Python’s window toolkit.',
  'Press ▶ Run. The window appears in the CodeLab Browser GUI panel below the output.',
  'Click its buttons and type in its boxes: your Python functions run when you do.',
  'Press ■ Stop or the window’s ✕ to close it. Change the code and run again.',
  'Use ⬇ Download .py to keep your program. It also runs with real Tkinter on a computer with Python installed.',
];

/** Build a Foundation Python Lab environment (no turtle pane). */
export function py(
  file: string,
  starter: string,
  solution: string,
  expected: string,
  opts: { steps?: string[]; sampleInputs?: string[]; gui?: boolean } = {},
): PythonEnvironment {
  return {
    kind: 'python',
    file,
    starter,
    solution,
    steps: opts.steps ?? (opts.gui ? GUI_STEPS : PY_STEPS),
    expected,
    turtle: false,
    sampleInputs: opts.sampleInputs,
  };
}

/* ---------- Browser adaptations (shown on the lesson page) ---------- */

export const COLAB_ADAPTATION =
  'Browser adaptation: the PDF uses Google Colab. GIAST CodeLab’s built-in Python Lab is the default here: real Python 3 running inside this browser, with no Google account, no install and nothing uploaded. It works like a Colab cell: type code, press Run, and the result appears underneath. Classes that already use Colab may keep using it with an adult-managed account.';

export const VSCODE_ADAPTATION =
  'Browser adaptation: installing VS Code needs a computer you are allowed to install software on and an adult to help. In CodeLab you write the same program in Python Lab and press ⬇ Download .py to get a real my_name.py file. The optional adult-assisted guide below shows how to open that file in VS Code and run it in the terminal. CodeLab never installs anything.';

export const PIP_ADAPTATION =
  'Browser adaptation: pip installs extra packages from the internet onto a computer. CodeLab does not install packages and blocks network access from Python, so this lesson explains pip and uses the built-in modules (math, random) that are already included. On a home computer, an adult can run pip install … in a terminal.';

export const GIT_ADAPTATION =
  'Browser adaptation (local simulation): real Git needs an install, and GitHub needs an account that children under 13 cannot create on their own. CodeLab simulates add → commit → push in this browser so you can practise version control safely. Nothing is sent to GitHub. With an adult, a class can later use a teacher-managed GitHub organisation.';

export const GUI_ADAPTATION =
  'Browser adaptation: real Tkinter opens a desktop window, which browsers cannot do. CodeLab provides the CodeLab Browser GUI (Tkinter-style compatibility): you write normal import tkinter code and the window is drawn on this page. It supports a documented subset (Tk, Label, Button, Entry, Text, Listbox, Frame, Canvas, StringVar/IntVar, pack/grid/place, bind, after, messagebox.showinfo). Anything outside that subset stops with a clear “not supported in the CodeLab Browser GUI” error. The same code runs with real Tkinter on a computer.';

export const INTERNET_ADAPTATION =
  'Browser adaptation: Python in CodeLab has no network access (for safety), so it cannot use the requests module. The lesson’s Python program practises the is_connected() logic with a simulated answer, and the Internet Connection Check tool below does a real, safe check: it asks only this CodeLab website for a tiny file. Simulated results are clearly labelled.';

export const IMAGE_ADAPTATION =
  'Browser adaptation: the PDF uses the Pillow library, installed with pip. CodeLab does not install Pillow. The image tool below is a browser implementation of the same image-processing ideas: your picture is processed on this device with the HTML canvas, the original is never changed, and nothing is uploaded. The Python program practises the file-name and loop logic.';

export const DUPLICATE_ADAPTATION =
  'Browser adaptation: a browser page cannot scan your folders by itself. You choose the files (or a folder) and CodeLab compares their contents with SHA-256 fingerprints on this device. For safety it only lists duplicates and lets you download a report: it never deletes, moves or uploads anything. The Python program practises the same hashing idea with hashlib.';

export const CURRENCY_NOTE =
  'Exchange rates in this lesson are fixed teaching values chosen by the teacher (static, not live market rates). Real rates change every day.';
