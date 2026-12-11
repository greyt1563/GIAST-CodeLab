// @vitest-environment node
/**
 * Foundation Program runtime tests with real Pyodide: input() in both modes,
 * the standard-library modules the course uses, OOP, errors, and the CodeLab
 * Browser GUI (tkinter-style) module including callbacks, keys and after().
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadPyodide } from 'pyodide';
import { beforeAll, describe, expect, it } from 'vitest';
import type { RunError, RunResult, WorkerToMain } from '../../src/python/protocol';
import { setupSession, type PyodideLike, type PythonSession } from '../../src/python/session';

const ROOT = join(__dirname, '../..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const base = {
  outputLimit: 20_000,
  turtleSource: read('src/python/py/turtle.py'),
  harnessSource: read('src/python/py/harness.py'),
  tkinterSources: { '__init__.py': read('src/python/py/tkinter/__init__.py'), 'messagebox.py': read('src/python/py/tkinter/messagebox.py') },
};

let replay: PythonSession;
let shared: PythonSession;
let msgs: WorkerToMain[] = [];
let sharedAnswers: (string | null)[] = [];
const prompts: string[] = [];

const out = () => msgs.filter((m) => m.type === 'stdout').map((m) => (m as { text: string }).text).join('');
const errText = () => msgs.filter((m) => m.type === 'stderr').map((m) => (m as { text: string }).text).join('');
const lastGui = () => {
  const g = msgs.filter((m) => m.type === 'gui');
  return g.length ? JSON.parse((g[g.length - 1] as { json: string }).json) : null;
};

/** Run like the page does in replay mode: re-run with the answers so far until the program finishes. */
function runReplay(code: string, answers: string[]): { result: RunResult; stdout: string; prompts: string[] } {
  const given: string[] = [];
  let shown = 0;
  let text = '';
  const asked: string[] = [];
  for (let i = 0; i < 50; i++) {
    msgs = [];
    const result = replay.run(code, { answers: given, skipChars: shown, seed: 42 });
    const o = out();
    shown += o.length;
    text += o;
    if (!result.ok && result.type === '__giast_need_input__') {
      asked.push((result as { prompt: string }).prompt);
      given.push(answers.shift() ?? '');
      continue;
    }
    return { result, stdout: text, prompts: asked };
  }
  throw new Error('too many replays');
}

function runShared(code: string, answers: (string | null)[]) {
  msgs = [];
  sharedAnswers = [...answers];
  prompts.length = 0;
  const result = shared.run(code);
  return { result, stdout: out(), stderr: errText() };
}

beforeAll(async () => {
  const py1 = (await loadPyodide()) as unknown as PyodideLike;
  replay = setupSession(py1, (m) => msgs.push(m), { ...base, inputMode: 'replay' });
  const py2 = (await loadPyodide()) as unknown as PyodideLike;
  shared = setupSession(py2, (m) => msgs.push(m), {
    ...base,
    inputMode: 'shared',
    readInput: (p) => {
      prompts.push(p);
      return sharedAnswers.length ? sharedAnswers.shift()! : null;
    },
  });
}, 180_000);

const ABOUT_ME = `name = input('What is your name? ')
food = input('Favourite food? ')
game = input('Favourite game? ')
print('Hi ' + name + '! You like ' + food + ' and ' + game + '.')`;

describe('input() in shared mode (cross-origin isolated browsers)', () => {
  it('asks three questions in order and echoes each answer', () => {
    const r = runShared(ABOUT_ME, ['Ana', 'pizza', 'chess']);
    expect(r.result.ok).toBe(true);
    expect(prompts).toEqual(['What is your name? ', 'Favourite food? ', 'Favourite game? ']);
    expect(r.stdout).toBe('What is your name? Ana\nFavourite food? pizza\nFavourite game? chess\nHi Ana! You like pizza and chess.\n');
  });
  it('accepts an empty answer', () => {
    const r = runShared('x = input("Press Enter: ")\nprint(repr(x))', ['']);
    expect(r.stdout).toBe("Press Enter: \n''\n");
  });
  it('numeric conversion with int() and a friendly ValueError for text', () => {
    expect(runShared('age = int(input("Age: "))\nprint("Next year:", age + 1)', ['11']).stdout).toContain('Next year: 12');
    const bad = runShared('age = int(input("Age: "))', ['eleven']);
    expect((bad.result as RunError).type).toBe('ValueError');
  });
  it('raises EOFError when the page cancels input', () => {
    const r = runShared('input("Name? ")', [null]);
    expect((r.result as RunError).type).toBe('EOFError');
  });
  it('keeps only the first line and caps very long answers', () => {
    const r = runShared('s = input()\nprint(len(s))', ['a'.repeat(5000)]);
    expect(r.stdout.trim().endsWith('2000')).toBe(true);
  });
});

describe('input() in replay mode (other browsers)', () => {
  it('About Me: re-runs with answers and never repeats output', () => {
    const r = runReplay(ABOUT_ME, ['Ana', 'pizza', 'chess']);
    expect(r.result.ok).toBe(true);
    expect(r.prompts).toEqual(['What is your name? ', 'Favourite food? ', 'Favourite game? ']);
    expect(r.stdout).toBe('What is your name? Ana\nFavourite food? pizza\nFavourite game? chess\nHi Ana! You like pizza and chess.\n');
  });
  it('a random secret stays the same across replays (seeded)', () => {
    const code = `import random
secret = random.randint(1, 1000)
print("thinking")
g = int(input("Guess: "))
print("secret was", secret)
print("again", random.randint(1, 1000))`;
    const a = runReplay(code, ['5']);
    const b = runReplay(code, ['7']);
    expect(a.stdout.match(/thinking/g)).toHaveLength(1);
    expect(a.stdout.split('secret was')[1]).toBe(b.stdout.split('secret was')[1]);
  });
  it('student "except Exception" does not swallow the input signal', () => {
    const r = runReplay('try:\n    n = input("n? ")\nexcept Exception:\n    n = "caught"\nprint(n)', ['ok']);
    expect(r.stdout).toContain('n? ok\nok');
  });
  it('menu-driven To-Do list works with many inputs', () => {
    const code = `tasks = []
done = []
while True:
    choice = input("1 Add 2 View 3 Remove 4 Done 5 Exit: ")
    if choice == "1":
        tasks.append(input("Task: "))
    elif choice == "2":
        print(tasks)
    elif choice == "3":
        t = input("Remove: ")
        if t in tasks:
            tasks.remove(t)
        else:
            print("Not found")
    elif choice == "4":
        t = input("Done: ")
        if t in tasks:
            tasks.remove(t)
            done.append(t)
    elif choice == "5":
        break
print("Tasks:", tasks, "Done:", done)`;
    const r = runReplay(code, ['1', 'homework', '1', 'piano', '1', 'read', '3', 'swim', '3', 'piano', '4', 'read', '2', '5']);
    expect(r.result.ok).toBe(true);
    expect(r.stdout).toContain('Not found');
    expect(r.stdout).toContain("Tasks: ['homework'] Done: ['read']");
  });
});

describe('standard library and language features used by the Foundation Program', () => {
  const ok = (code: string) => {
    const r = runShared(code, []);
    expect(r.result.ok, (r.result as RunError).message).toBe(true);
    return r.stdout;
  };
  it('collections, array.array, type()', () => {
    expect(ok("print(type(11), type(9.99), type('a'), type(True))")).toBe("<class 'int'> <class 'float'> <class 'str'> <class 'bool'>\n");
    expect(ok("import array\nnums = array.array('i',[1,2,3])\nprint(nums)\nprint([1, 'two', 3.0, True])")).toBe("array('i', [1, 2, 3])\n[1, 'two', 3.0, True]\n");
    expect(ok("print(set(['a','b','a']) == {'a','b'}, (4,5)[1], {'name':'Ana','age':11}['age'])")).toBe('True 5 11\n');
    const r = runShared("import array\nnums = array.array('i',[1,2])\nnums.append('three')", []);
    expect((r.result as RunError).type).toBe('TypeError');
  });
  it('operators and precedence', () => {
    expect(ok('a, b = 10, 3\nprint(a + b, a - b, a * b)\nprint(a / b, a % b, a ** b)')).toBe('13 7 30\n3.3333333333333335 1 1000\n');
    expect(ok('print(2 + 3 * 4)\nprint((2 + 3) * 4)')).toBe('14\n20\n');
  });
  it('strings, slicing, format, ASCII', () => {
    expect(ok("full_name = 'Ana Maria Lopez'\nprint(full_name.split()[0], full_name[0:3], full_name.replace('Maria','M.'))")).toBe('Ana Ana Ana M. Lopez\n');
    expect(ok("print('Your password has {} characters'.format(len('sunshine')), ord('A'), 'a' < 'b', 'Z' < 'a')")).toBe('Your password has 8 characters 65 True True\n');
  });
  it('match statement, ternary, loops with break/continue', () => {
    expect(ok("day='sat'\nmatch day:\n    case 'sat' | 'sun':\n        print('weekend')\n    case _:\n        print('school')")).toBe('weekend\n');
    expect(ok("score=35\nprint('Pass' if score >= 40 else 'Fail')\nfor i in range(1,11):\n    if i % 2: continue\n    if i > 8: break\n    print(i, end=' ')")).toBe('Fail\n2 4 6 8 ');
  });
  it('functions: default args, return, local scope', () => {
    expect(ok("def greet(name, age=10):\n    return f'{name} {age}'\nprint(greet('Ana'), greet('Ravi', 12))")).toBe('Ana 10 Ravi 12\n');
    const r = runShared('def f():\n    secret = 5\nf()\nprint(secret)', []);
    expect((r.result as RunError).type).toBe('NameError');
  });
  it('classes, objects and methods', () => {
    expect(ok("class Pet:\n    def __init__(self, name, sound):\n        self.name = name; self.sound = sound\n    def make_sound(self):\n        print(self.name + ' says ' + self.sound)\nPet('Rex','Woof').make_sound()")).toBe('Rex says Woof\n');
  });
  it('math, random, datetime, hashlib, json', () => {
    expect(ok('import math\nprint(round(math.pi * 5 ** 2, 4), math.sqrt(16))')).toBe('78.5398 4.0\n');
    expect(ok('import random\nrandom.seed(1)\nx = random.randint(1, 6)\nprint(1 <= x <= 6, random.choice(["Yes","No"]) in ("Yes","No"))')).toBe('True True\n');
    expect(ok('import datetime\nprint(datetime.datetime.now().year >= 2024, datetime.date(2014, 5, 1).year)')).toBe('True 2014\n');
    expect(ok("import hashlib\nprint(hashlib.sha256(b'abc').hexdigest()[:16], hashlib.md5(b'abc').hexdigest()[:8])")).toBe('ba7816bf8f01cfea 90015098\n');
    expect(ok("import json\nprint(json.dumps({'a': [1, 2]}))")).toBe('{"a": [1, 2]}\n');
    expect(ok('print(bin(10), bin(255)[2:], int("1010", 2))')).toBe('0b1010 11111111 10\n');
  });
  it('syntax and runtime errors are reported with a line number', () => {
    const s = runShared('print("hi"\n', []);
    expect((s.result as RunError).type).toBe('SyntaxError');
    const z = runShared('a = 1\nprint(a / 0)', []);
    expect((z.result as RunError).type).toBe('ZeroDivisionError');
    expect((z.result as RunError).line).toBe(2);
  });
  it('pip and desktop-only modules fail clearly', () => {
    const r = runShared('import requests', []);
    expect((r.result as RunError).type).toBe('ModuleNotFoundError');
  });
});

describe('CodeLab Browser GUI (tkinter-style)', () => {
  const FORM = `import tkinter as tk
window = tk.Tk()
window.title('Sign up')
window.geometry('400x300')
tk.Label(window, text='Enter your name:').pack()
entry = tk.Entry(window)
entry.pack()
result_label = tk.Label(window, text='', fg='blue')
result_label.pack()
def on_submit():
    name = entry.get()
    result_label.config(text='Welcome, ' + name + '!')
def clear():
    entry.delete(0, tk.END)
    result_label['text'] = ''
tk.Button(window, text='Submit', command=on_submit).pack()
tk.Button(window, text='Clear', command=clear).pack()
window.mainloop()
print('never printed')`;

  it('builds a window with widgets and stops the program at mainloop()', () => {
    const r = runShared(FORM, []);
    expect(r.result.ok).toBe(true);
    expect((r.result as { gui?: boolean }).gui).toBe(true);
    expect(r.stdout).not.toContain('never printed');
    const g = lastGui();
    expect(g.open).toBe(true);
    const root = g.widgets.find((w: { type: string }) => w.type === 'tk');
    expect(root).toMatchObject({ title: 'Sign up', w: 400, h: 300 });
    expect(g.widgets.map((w: { type: string }) => w.type)).toEqual(['tk', 'label', 'entry', 'label', 'button', 'button']);
  });

  it('runs a button callback that reads an Entry and updates a Label', () => {
    runShared(FORM, []);
    const g = lastGui();
    const entry = g.widgets.find((w: { type: string }) => w.type === 'entry');
    const submit = g.widgets.find((w: { text: string }) => w.text === 'Submit');
    shared.guiInput(entry.id, 'Ana');
    msgs = [];
    expect(shared.guiEvent({ kind: 'command', widget: submit.id })).toBe(true);
    expect(lastGui().widgets.find((w: { fg: string }) => w.fg === 'blue').text).toBe('Welcome, Ana!');
    const clear = g.widgets.find((w: { text: string }) => w.text === 'Clear');
    msgs = [];
    shared.guiEvent({ kind: 'command', widget: clear.id });
    const after = lastGui();
    expect(after.widgets.find((w: { type: string }) => w.type === 'entry').value).toBe('');
  });

  it('prints callback errors like Tkinter and keeps the window open', () => {
    runShared("import tkinter as tk\nw = tk.Tk()\ndef bad():\n    1/0\nb = tk.Button(w, text='Go', command=bad)\nb.pack()\nw.mainloop()", []);
    const btn = lastGui().widgets.find((x: { type: string }) => x.type === 'button');
    msgs = [];
    expect(shared.guiEvent({ kind: 'command', widget: btn.id })).toBe(true);
    expect(errText()).toContain('Exception in Tkinter callback');
    expect(errText()).toContain('ZeroDivisionError');
  });

  it('Canvas shapes, move, coords, delete and a bar chart loop', () => {
    const r = runShared(`import tkinter as tk
window = tk.Tk()
canvas = tk.Canvas(window, width=300, height=200, bg='white')
canvas.pack()
data = [50, 120, 80, 30]
for i, value in enumerate(data):
    canvas.create_rectangle(i*60, 200-value, i*60+40, 200, fill='blue', tags='bar')
dot = canvas.create_oval(10, 10, 30, 30, fill='red')
canvas.create_line(0, 0, 300, 200)
canvas.create_text(150, 20, text='Votes', font=('Arial', 14, 'bold'))
canvas.move(dot, 5, 5)
print(canvas.coords(dot))
canvas.delete('bar')
print(len(canvas.find_all()))
window.mainloop()`, []);
    expect(r.result.ok).toBe(true);
    expect(r.stdout).toBe('[15.0, 15.0, 35.0, 35.0]\n3\n');
    const c = lastGui().widgets.find((w: { type: string }) => w.type === 'canvas');
    expect(c.items.map((i: { kind: string }) => i.kind)).toEqual(['oval', 'line', 'text']);
  });

  it('keyboard bindings, after() timers and destroy()', async () => {
    const r = runShared(`import tkinter as tk
w = tk.Tk()
label = tk.Label(w, text='0')
label.pack()
state = {'dir': 'Right', 'ticks': 0}
def key(e):
    state['dir'] = e.keysym
w.bind('<Up>', key)
w.bind('<Left>', key)
def tick():
    state['ticks'] += 1
    label.config(text=state['dir'] + ' ' + str(state['ticks']))
    if state['ticks'] < 3:
        w.after(20, tick)
    else:
        w.destroy()
w.after(20, tick)
w.mainloop()`, []);
    expect((r.result as { gui?: boolean }).gui).toBe(true);
    expect(shared.pendingTimers()).toBe(1);
    msgs = [];
    shared.guiEvent({ kind: 'key', keysym: 'Up', char: '' });
    await new Promise((res) => setTimeout(res, 300));
    const ends = msgs.filter((m) => m.type === 'cb-end') as { open: boolean }[];
    expect(ends.length).toBe(3); // three timer ticks; the key event is delivered directly here
    expect(ends[ends.length - 1].open).toBe(false);
    expect(shared.pendingTimers()).toBe(0);
  });

  it('StringVar, Listbox, grid and messagebox', () => {
    const r = runShared(`import tkinter as tk
from tkinter import messagebox
w = tk.Tk()
v = tk.StringVar(value='hello')
tk.Label(w, textvariable=v).grid(row=0, column=0)
lb = tk.Listbox(w)
lb.grid(row=1, column=0)
for t in ['read', 'swim']:
    lb.insert(tk.END, t)
lb.delete(0)
v.set('changed')
messagebox.showinfo('Done', 'Saved!')
print(lb.get(0), lb.size())
w.mainloop()`, []);
    expect(r.stdout).toBe('swim 1\n');
    const g = lastGui();
    expect(g.widgets.find((x: { type: string }) => x.type === 'label').text).toBe('changed');
    expect(g.dialogs[0]).toMatchObject({ kind: 'info', title: 'Done', message: 'Saved!' });
  });

  it('unsupported Tkinter features raise TclError with a clear message', () => {
    for (const code of ['import tkinter as tk\ntk.Scale()', 'import tkinter as tk\nfrom tkinter import ttk', 'import tkinter as tk\nw=tk.Tk()\ntk.Toplevel(w)', "import tkinter as tk\nw=tk.Tk()\nw.bind('<Motion>', print)", 'from tkinter import messagebox\nmessagebox.askyesno("a","b")']) {
      const r = runShared(code, []);
      expect(r.result.ok, code).toBe(false);
      expect((r.result as RunError).message, code).toMatch(/CodeLab Browser GUI/);
    }
  });

  it('a new run resets the GUI and cancels old timers', () => {
    runShared("import tkinter as tk\nw = tk.Tk()\nw.after(10000, print)\nw.mainloop()", []);
    expect(shared.pendingTimers()).toBe(1);
    const r = runShared('print("plain")', []);
    expect((r.result as { gui?: boolean }).gui).toBeUndefined();
    expect(shared.pendingTimers()).toBe(0);
  });
});
