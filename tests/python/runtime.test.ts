// @vitest-environment node
/**
 * Python Lab runtime tests: real Pyodide (the same pinned npm package the
 * browser uses), the real browser turtle module and the real run harness.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadPyodide } from 'pyodide';
import { beforeAll, describe, expect, it } from 'vitest';
import { PYTHON_STARTERS, PLAYGROUND_STARTER } from '../../content/young-innovators/python-starters';
import { explainError } from '../../src/python/errors';
import type { RunError, RunResult, WorkerToMain } from '../../src/python/protocol';
import { setupSession, type PyodideLike, type PythonSession } from '../../src/python/session';
import { applyCommand, emptyScene, parseBatch, sceneToSvg, type Scene } from '../../src/python/turtleScene';

const ROOT = join(__dirname, '../..');
const turtleSource = readFileSync(join(ROOT, 'src/python/py/turtle.py'), 'utf8');
const harnessSource = readFileSync(join(ROOT, 'src/python/py/harness.py'), 'utf8');

let session: PythonSession;
let pyodide: PyodideLike;
let messages: WorkerToMain[] = [];

interface Run {
  result: RunResult;
  stdout: string;
  stderr: string;
  cmds: Record<string, unknown>[];
  scene: Scene;
  limitHit: boolean;
}

function run(code: string): Run {
  messages = [];
  const result = session.run(code);
  const cmds = messages.filter((m) => m.type === 'turtle').flatMap((m) => parseBatch((m as { json: string }).json));
  const scene = emptyScene();
  for (const c of cmds) applyCommand(scene, c);
  return {
    result,
    stdout: messages.filter((m) => m.type === 'stdout').map((m) => (m as { text: string }).text).join(''),
    stderr: messages.filter((m) => m.type === 'stderr').map((m) => (m as { text: string }).text).join(''),
    cmds,
    scene,
    limitHit: messages.some((m) => m.type === 'output-limit'),
  };
}

const err = (r: Run) => r.result as RunError;
const lines = (r: Run) => r.scene.items.filter((i) => i.k === 'line');
const fills = (r: Run) => r.scene.items.filter((i) => i.k === 'fill' && i.pts);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

beforeAll(async () => {
  const py = (await loadPyodide()) as unknown as PyodideLike;
  pyodide = py;
  session = setupSession(py, (m) => messages.push(m), { outputLimit: 5_000, turtleSource, harnessSource });
}, 120_000);

describe('Python basics (acceptance list 1-7)', () => {
  it('1. print("Hello, GIAST!")', () => {
    const r = run('print("Hello, GIAST!")');
    expect(r.result.ok).toBe(true);
    expect(r.stdout).toBe('Hello, GIAST!\n');
  });
  it('2. arithmetic and variables', () => {
    const r = run('a = 7\nb = 5\nprint(a + b, a * b, a / 2, a // 2, a % 2, 2 ** 10)');
    expect(r.stdout).toBe('12 35 3.5 3 1 1024\n');
  });
  it('3. for loop', () => {
    expect(run('for i in range(4):\n    print(i)').stdout).toBe('0\n1\n2\n3\n');
  });
  it('4. terminating while loop', () => {
    expect(run('n = 0\nwhile n < 5:\n    n = n + 2\nprint(n)').stdout).toBe('6\n');
  });
  it('5. custom functions', () => {
    expect(run('def double(x):\n    return x * 2\nprint(double(21))').stdout).toBe('42\n');
  });
  it('6. parameters and arguments (positional, keyword, default)', () => {
    expect(run('def area(w, h=2):\n    return w * h\nprint(area(3), area(3, 4), area(h=5, w=2))').stdout).toBe('6 12 10\n');
  });
  it('7. math and random', () => {
    const r = run('import math, random\nrandom.seed(1)\nprint(math.sqrt(16), round(math.pi, 2))\nx = random.randint(1, 6)\nprint(1 <= x <= 6)');
    expect(r.stdout).toBe('4.0 3.14\nTrue\n');
  });
  it('runs real CPython 3 (not a JavaScript imitation)', () => {
    const r = run('import sys\nprint(sys.version_info[0], sys.implementation.name)');
    expect(r.stdout).toBe('3 cpython\n');
  });
  it('each run starts with a fresh namespace', () => {
    run('secret = 5');
    expect(err(run('print(secret)')).type).toBe('NameError');
  });
});

describe('Turtle (acceptance list 8-12)', () => {
  it('8. movement: forward, backward, left, right (and short names)', () => {
    const r = run('import turtle\nt = turtle.Turtle()\nt.forward(100)\nt.left(90)\nt.fd(50)\nt.rt(90)\nt.backward(30)\nt.back(10)\nprint(t.position(), t.heading())');
    expect(r.result.ok).toBe(true);
    expect(r.stdout).toBe('(60.00,50.00) 0.0\n');
    const l = lines(r);
    expect(l).toHaveLength(4);
    expect(l[0]).toMatchObject({ x1: 0, y1: 0, x2: 100, y2: 0, col: 'black', w: 1 });
    expect(l[1]).toMatchObject({ x1: 100, y1: 0, x2: 100, y2: 50 });
  });
  it('9. polygon drawing closes the shape', () => {
    const r = run('import turtle\nt = turtle.Turtle()\nfor i in range(6):\n    t.forward(80)\n    t.right(60)\nprint(round(t.xcor(), 6) == 0, round(t.ycor(), 6) == 0)');
    expect(r.stdout).toBe('True True\n');
    expect(lines(r)).toHaveLength(6);
  });
  it('10. begin_fill / end_fill produce one filled polygon under the outline', () => {
    const r = run('import turtle\nt = turtle.Turtle()\nt.fillcolor("cyan")\nt.begin_fill()\nfor i in range(4):\n    t.forward(100)\n    t.right(90)\nt.end_fill()\nprint(t.filling())');
    expect(r.stdout).toBe('False\n');
    const f = fills(r);
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ col: 'cyan' });
    expect(r.scene.items.indexOf(f[0])).toBe(0); // fill is drawn before (under) its outline
    expect((f[0] as { pts: number[][] }).pts).toHaveLength(5);
  });
  it('10b. end_fill without begin_fill does nothing (like desktop turtle); a 2-point fill draws nothing', () => {
    const r = run('import turtle\nt = turtle.Turtle()\nt.end_fill()\nt.begin_fill()\nt.forward(10)\nt.end_fill()');
    expect(r.result.ok).toBe(true);
    expect(fills(r)).toHaveLength(0);
  });
  it('11. colours and pen width', () => {
    const r = run('import turtle\nt = turtle.Turtle()\nt.pencolor("red")\nt.pensize(5)\nt.fd(10)\nt.color("#00FF00", "light blue")\nt.width(2)\nt.fd(10)\nturtle.colormode(255)\nt.pencolor(255, 128, 0)\nt.fd(10)\nprint(t.pencolor(), t.fillcolor(), t.pensize())');
    expect(r.result.ok).toBe(true);
    const l = lines(r);
    expect(l.map((x) => [x.col, x.w])).toEqual([['red', 5], ['#00ff00', 2], ['#ff8000', 2]]);
    expect(r.stdout).toBe('(255, 128, 0) light blue 2\n');
  });
  it('11b. a bad colour raises a clear TurtleGraphicsError (not a silent wrong drawing)', () => {
    const r = run('import turtle\nt = turtle.Turtle()\nt.pencolor("rainbowish")');
    expect(err(r).type).toBe('TurtleGraphicsError');
    expect(err(r).message).toMatch(/bad color string: rainbowish/);
    expect(err(r).line).toBe(3);
  });
  it('12. goto, setx, sety, setheading, home, towards, distance', () => {
    const r = run(
      'import turtle\nt = turtle.Turtle()\nt.penup()\nt.goto(30, 40)\nprint(t.distance(0, 0))\nt.pendown()\nt.setx(0)\nt.sety(0)\nt.setheading(90)\nprint(t.heading())\nt.seth(-90)\nprint(t.heading(), t.towards(0, 10))\nt.goto((5, 5))\nt.home()\nprint(t.pos(), t.heading(), t.isdown())',
    );
    expect(r.stdout).toBe('50.0\n90.0\n270.0 90.0\n(0.00,0.00) 0.0 True\n');
    expect(r.cmds.some((c) => c.c === 'move' && c.x === 30 && c.y === 40)).toBe(true);
  });
  it('circle(), dot(), write(), stamp(), hide/show, shape and speed', () => {
    const r = run(
      'import turtle\nt = turtle.Turtle()\nt.speed(0)\nt.shape("turtle")\nt.circle(50)\nprint(round(t.xcor(), 6) == 0, round(t.ycor(), 6) == 0, round(t.heading()) % 360)\nt.circle(40, 90)\nt.dot(20, "red")\nt.write("Hi", align="center", font=("Arial", 16, "bold"))\nt.stamp()\nt.hideturtle()\nprint(t.isvisible(), t.shape(), t.speed())\nt.showturtle()',
    );
    expect(r.result.ok).toBe(true);
    expect(r.stdout).toBe('True True 0\nFalse turtle 0\n');
    expect(lines(r).length).toBeGreaterThan(10);
    expect(r.scene.items.some((i) => i.k === 'dot' && i.col === 'red' && i.size === 20)).toBe(true);
    expect(r.scene.items.some((i) => i.k === 'text' && i.text === 'Hi' && i.align === 'center')).toBe(true);
    expect(r.scene.items.some((i) => i.k === 'stamp')).toBe(true);
    expect([...r.scene.turtles.values()][0]).toMatchObject({ visible: true, shape: 'turtle', speed: 0 });
  });
  it('functional API (turtle.forward), Screen, bgcolor, clear and reset, done/mainloop', () => {
    const r = run('import turtle\nscreen = turtle.Screen()\nscreen.bgcolor("black")\nturtle.forward(50)\nturtle.clear()\nturtle.pu()\nturtle.fd(10)\nturtle.pd()\nturtle.fd(10)\nturtle.reset()\nturtle.lt(90)\nturtle.fd(5)\nturtle.done()\nturtle.mainloop()\nprint(turtle.Screen() is screen, turtle.position())');
    expect(r.result.ok).toBe(true);
    expect(r.scene.bg).toBe('black');
    expect(lines(r)).toHaveLength(1); // only the line after reset() remains
    expect(r.stdout).toBe('True (0.00,5.00)\n');
  });
  it('clearscreen removes everything; several turtles keep their own drawings', () => {
    const r = run('import turtle\na = turtle.Turtle()\nb = turtle.Turtle()\na.fd(10)\nb.fd(20)\na.clear()\nprint(len(turtle.Screen().turtles()))');
    expect(lines(r)).toHaveLength(1);
    expect(r.stdout).toBe('2\n');
    const r2 = run('import turtle\nt = turtle.Turtle()\nt.fd(10)\nturtle.clearscreen()');
    expect(lines(r2)).toHaveLength(0);
  });
  it('uses the GIAST browser turtle, never Tk', () => {
    const r = run('import turtle, sys\nprint(turtle.__file__, "tkinter" in sys.modules)');
    expect(r.stdout).toBe('/giast/turtle.py False\n');
  });
  it('unsupported features raise a clear error', () => {
    for (const code of ['turtle.onkey(print, "Up")', 'turtle.textinput("a", "b")', 'turtle.Screen().bgpic("x.gif")', 'turtle.Turtle().shape("dragon")']) {
      const r = run(`import turtle\n${code}`);
      expect(err(r).type, code).toBe('TurtleGraphicsError');
    }
  });
  it('wrong argument types raise TypeError like desktop turtle', () => {
    expect(err(run('import turtle\nturtle.forward("10")')).type).toBe('TypeError');
  });
  it('turtle state resets between runs', () => {
    run('import turtle\nturtle.colormode(255)\nturtle.forward(10)');
    const r = run('import turtle\nprint(turtle.colormode(), turtle.position())');
    expect(r.stdout).toBe('1.0 (0.00,0.00)\n');
    expect(r.cmds[0]).toMatchObject({ c: 'reset' });
  });
  it('SVG export contains the drawing', () => {
    const r = run('import turtle\nt = turtle.Turtle()\nt.color("red", "yellow")\nt.begin_fill()\nt.circle(30)\nt.end_fill()\nt.write("A")');
    const svg = sceneToSvg(r.scene);
    expect(svg).toMatch(/^<svg xmlns/);
    expect(svg).toContain('<polygon');
    expect(svg).toContain('stroke="red"');
    expect(svg).toContain('>A</text>');
  });
});

describe('Errors (acceptance list 13-16)', () => {
  it('13. NameError with line number and friendly help', () => {
    const r = run('x = 1\nprint(y)');
    expect(err(r)).toMatchObject({ ok: false, type: 'NameError', line: 2 });
    expect(err(r).traceback).toMatch(/File "main.py", line 2/);
    expect(err(r).traceback).toMatch(/NameError: name 'y' is not defined/);
    expect(err(r).traceback).not.toMatch(/_pyodide|_base\.py|harness/);
    expect(explainError(err(r))).toMatch(/does not know the name "y" on line 2/);
  });
  it('13b. the Week 58 typo: turtle.forwrad(100) / t.forwrad(100)', () => {
    const a = run('import turtle\nturtle.forwrad(100)');
    expect(err(a)).toMatchObject({ type: 'AttributeError', line: 2 });
    expect(err(a).message).toMatch(/module 'turtle' has no attribute 'forwrad'/);
    const b = run('import turtle\nt = turtle.Turtle()\nt.forwrad(100)');
    expect(err(b).message).toMatch(/'Turtle' object has no attribute 'forwrad'/);
    expect(explainError(err(b))).toMatch(/"forwrad" is not a command/);
    const c = run('import turtle\nt = Turtle.turtle()');
    expect(err(c).type).toBe('NameError');
  });
  it('14. SyntaxError (missing colon) with line number', () => {
    const r = run('for i in range(4)\n    print(i)');
    expect(err(r)).toMatchObject({ type: 'SyntaxError', line: 1 });
    expect(err(r).traceback).toMatch(/File "main.py", line 1/);
    expect(explainError(err(r))).toMatch(/colon/);
  });
  it('15. IndentationError', () => {
    const r = run('def tri():\nprint("hi")');
    expect(err(r)).toMatchObject({ type: 'IndentationError', line: 2 });
    expect(explainError(err(r))).toMatch(/4 spaces/);
  });
  it('16. TypeError: missing argument (Week 61 debugging task)', () => {
    const r = run('def draw(size):\n    print(size)\n\ndraw()');
    expect(err(r)).toMatchObject({ type: 'TypeError', line: 4 });
    expect(err(r).message).toMatch(/missing 1 required positional argument: 'size'/);
    expect(explainError(err(r))).toMatch(/draw\(50\)/);
  });
  it('errors inside functions show the whole chain of student lines', () => {
    const r = run('def a():\n    return 1 / 0\n\na()');
    expect(err(r)).toMatchObject({ type: 'ZeroDivisionError', line: 2 });
    expect(err(r).traceback).toMatch(/line 4[\s\S]*line 2/);
  });
  it('input() pauses the program and asks the page for an answer (replay mode)', () => {
    // Interactive input() is tested with real answers in tests/python/foundation-runtime.test.ts.
    expect(run('name = input("Name? ")').result).toMatchObject({ ok: false, type: '__giast_need_input__', prompt: 'Name? ' });
  });
  it('unavailable modules give ModuleNotFoundError', () => {
    expect(err(run('import numpy')).type).toBe('ModuleNotFoundError');
  });
  it('a Python crash leaves the runtime usable', () => {
    run('raise SystemError("boom")');
    expect(run('print("still alive")').stdout).toBe('still alive\n');
  });
  it('exit() ends the program normally', () => {
    const r = run('print("a")\nexit()\nprint("b")');
    expect(r.result.ok).toBe(true);
    expect(r.stdout).toBe('a\n');
  });
});

describe('Limits (acceptance list 19)', () => {
  it('19. output flood is cut at the limit and reported', () => {
    const r = run('for i in range(100000):\n    print("flood", i)');
    expect(r.limitHit).toBe(true);
    expect(r.stdout.length).toBeLessThanOrEqual(5_000);
  }, 30_000); // runs 100,000 Python loop iterations; can exceed 5 s when other test files run in parallel
  it('the output counter resets for the next run', () => {
    const r = run('print("ok")');
    expect(r.limitHit).toBe(false);
    expect(r.stdout).toBe('ok\n');
  });
  it('drawing-command flood stops with a clear error', () => {
    const r = run('import turtle\nt = turtle.Turtle()\nfor i in range(300000):\n    t.left(1)');
    expect(err(r).type).toBe('TurtleGraphicsError');
    expect(err(r).message).toMatch(/Too many drawing commands/);
  }, 60_000);
});

describe('Curriculum starter and solution programs (Weeks 58-63)', () => {
  for (const s of PYTHON_STARTERS) {
    it(`Week ${s.week}: starter and solution run without errors and draw`, () => {
      for (const code of [s.starter, s.solution]) {
        const r = run(code);
        // Turtle lessons must be detected as turtle programs, so the page offers the Turtle drawing panel.
        expect(r.result, JSON.stringify(r.result)).toEqual({ ok: true, turtle: true });
        expect(lines(r).length).toBeGreaterThan(3);
      }
    });
  }
  const get = (w: number) => PYTHON_STARTERS.find((s) => s.week === w)!;
  it('Week 58 uses forward, backward, left and right with import turtle', () => {
    expect(get(58).starter).toMatch(/^import turtle/m);
    for (const cmd of ['forward', 'backward', 'left', 'right']) expect(get(58).starter).toMatch(new RegExp(`^t\\.${cmd}\\(`, 'm'));
    const solLines = get(58).solution.split('\n').filter((l) => /^t\.(forward|right|left|backward|penup|pendown|goto)/.test(l));
    expect(solLines.length).toBeGreaterThanOrEqual(12); // the 12-line challenge
  });
  it('Week 59 draws several regular polygons, at least one filled', () => {
    const r = run(get(59).starter);
    expect(fills(r).length).toBeGreaterThanOrEqual(1);
    const sol = run(get(59).solution);
    expect(fills(sol)).toHaveLength(4); // Geometric Shape Gallery: 4 filled polygons
    expect(new Set(lines(sol).map((l) => l.w)).size).toBe(4); // 4 border thicknesses
  });
  it('Week 60 defines at least two reusable drawing functions and calls them repeatedly', () => {
    for (const code of [get(60).starter, get(60).solution]) {
      expect((code.match(/^def \w+\(/gm) ?? []).length).toBeGreaterThanOrEqual(2);
    }
    expect((get(60).starter.match(/^draw_square\(\)/gm) ?? []).length).toBe(3);
  });
  it('Week 61 has a parameterised shape and an expanding spiral', () => {
    expect(get(61).starter).toMatch(/def draw_star\(size\)/);
    const r = run(get(61).starter);
    const teal = lines(r).filter((l) => l.col === 'teal');
    const lengths = teal.map((l) => Math.hypot(l.x2 - l.x1, l.y2 - l.y1));
    expect(lengths.length).toBe(60); // range(60); the first line has length 0
    expect(lengths.every((v, i) => i === 0 || v > lengths[i - 1])).toBe(true); // grows every step
  });
  it('Week 62 starter has the seeded blob bug (9°) and the solution fixes it (91°)', () => {
    expect(get(62).starter).toMatch(/t\.right\(9\)/);
    expect(get(62).starter).toMatch(/Hypnotic Tunnel[\s\S]*Fractal Snowflake[\s\S]*Retro Arcade Logo/);
    expect(get(62).solution).toMatch(/t\.right\(91\)/);
    expect(get(62).solution).not.toMatch(/t\.right\(9\)/);
  });
  it('Week 63 is a commented gallery piece that ends cleanly with done()', () => {
    for (const code of [get(63).starter, get(63).solution]) {
      expect(code).toMatch(/^# Title:/m);
      expect(code).toMatch(/^# Author:/m);
      expect(code.trimEnd()).toMatch(/turtle\.done\(\)/);
      const r = run(code);
      expect(fills(r).length).toBe(12); // 12 petals
      expect(r.scene.items.some((i) => i.k === 'text')).toBe(true);
    }
  });
  it('the Python Lab playground starter runs', () => {
    const r = run(PLAYGROUND_STARTER);
    expect(r.result.ok).toBe(true);
    expect(r.stdout).toBe('Hello, GIAST!\n');
  });
  it('angles behave: a square returns to its start', () => {
    const r = run('import turtle\nt = turtle.Turtle()\nfor i in range(4):\n    t.forward(100)\n    t.right(90)\nprint(t.position())');
    expect(r.stdout).toBe('(0.00,0.00)\n');
    const last = lines(r).at(-1)!;
    expect(near(last.x2, 0) && near(last.y2, 0)).toBe(true);
  });
});

describe('Turtle detection (conditional Turtle drawing panel)', () => {
  const used = () => messages.filter((m) => m.type === 'turtle-used').length;
  const flag = (r: Run) => Boolean((r.result as { turtle?: boolean }).turtle);

  it('an ordinary program is not a turtle program (no panel, no toggle)', () => {
    const r = run('print("Hello World")');
    expect(r.result).toEqual({ ok: true });
    expect(r.stdout).toBe('Hello World\n');
    expect(used()).toBe(0);
  });

  it('an input() program is not a turtle program, and input still works', () => {
    messages = [];
    const asked = session.run('name = input("Enter your name: ")\nprint("Hello", name)');
    expect(asked).toMatchObject({ ok: false, type: '__giast_need_input__', prompt: 'Enter your name: ' });
    expect('turtle' in asked).toBe(false);
    messages = [];
    const r = session.run('name = input("Enter your name: ")\nprint("Hello", name)', { answers: ['Ada'] });
    expect(r).toEqual({ ok: true });
    expect(messages.filter((m) => m.type === 'stdout').map((m) => (m as { text: string }).text).join('')).toBe('Enter your name: Ada\nHello Ada\n');
    expect(used()).toBe(0);
  });

  it('import turtle + turtle.forward(100) is detected and draws', () => {
    const r = run('import turtle\nturtle.forward(100)');
    expect(r.result).toEqual({ ok: true, turtle: true });
    expect(used()).toBe(1); // reported once, as soon as the import runs
    expect(lines(r)).toHaveLength(1);
  });

  it('the event arrives at the import, before later output and before input() pauses the program', () => {
    messages = [];
    session.run('import turtle\nprint("after")\nx = input("?")');
    const order = messages.map((m) => m.type);
    expect(order.indexOf('turtle-used')).toBeGreaterThanOrEqual(0);
    expect(order.indexOf('turtle-used')).toBeLessThan(order.indexOf('stdout'));
  });

  it('supports every normal import style', () => {
    for (const code of [
      'import turtle',
      'import turtle as t\nt.forward(10)',
      'from turtle import *\nforward(10)',
      'from turtle import Turtle\nTurtle().forward(10)',
      'import math, turtle',
      'def draw():\n    import turtle\n    turtle.circle(5)\ndraw()',
      't = __import__("turtle")',
      'import importlib\nm = importlib.import_module("turtle")\nm.forward(5)',
    ]) {
      expect(flag(run(code)), code).toBe(true);
    }
  });

  it('does not search the code text: the word turtle in strings, comments or unused code is not turtle use', () => {
    for (const code of [
      'print("import turtle")',
      '# import turtle\nprint(1)',
      'turtle = "a reptile"\nprint(turtle)',
      'def never_called():\n    import turtle\nprint("no drawing")',
      'if False:\n    import turtle',
    ]) {
      const r = run(code);
      expect(flag(r), code).toBe(false);
      expect(used(), code).toBe(0);
    }
  });

  it('a turtle program that fails later is still a turtle program (its drawing so far is shown)', () => {
    const r = run('import turtle\nturtle.forward(50)\nprint(undefined_name)');
    expect(r.result).toMatchObject({ ok: false, type: 'NameError', turtle: true });
  });

  it('switching from a turtle program to ordinary Python clears the detection', () => {
    expect(flag(run('import turtle\nturtle.forward(100)\nturtle.left(90)\nturtle.forward(100)'))).toBe(true);
    const r = run('print("Hello World")');
    expect(r.result).toEqual({ ok: true });
    expect(used()).toBe(0);
    // The page also gets a reset, so no old drawing is left behind.
    expect(r.scene.items).toHaveLength(0);
  });

  it('restores the normal import after every run, also after an error', () => {
    run('import turtle\nraise ValueError("boom")');
    const r = run('import builtins\nprint(builtins.__import__.__name__)\nimport json\nprint(json.dumps([1]))');
    expect(r.result).toEqual({ ok: true });
    expect(r.stdout).toBe('_tracking_import\n[1]\n');
    // Outside a run (after the error above too) the real import is back.
    expect(pyodide.runPython('import builtins\nbuiltins.__import__.__name__')).toBe('__import__');
  });
});
