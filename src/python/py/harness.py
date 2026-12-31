"""
GIAST CodeLab Python Lab harness. Runs one student program and reports the
result as JSON. Loaded once per worker, before any student code.

input() asks the page for an answer through the worker bridge:
* "shared" mode (cross-origin isolated pages): the worker waits for the answer.
* "replay" mode (other browsers): when no answer is queued the program stops
  with a special signal, the page asks the student, and the program runs again
  from the start with the answers so far (random is seeded so it repeats).

A lesson program runs in a fresh namespace every time. The Python Lab notebook
passes a "cell" option instead: its cells share one namespace, so a cell can
use the variables, functions and turtles of the cells that ran before it.
"""

import ast as _ast

import builtins as _builtins
import copy as _copy
import json as _json
import sys as _sys
import traceback as _traceback

import _giast_bridge as _bridge

_FILENAME = "main.py"
_MAX_INPUT = 2000
_MAX_VALUE = 10_000

# The file name of the code that is running, and of all student code that can appear in a traceback.
_current_file = _FILENAME
_student_files = {_FILENAME}


class _GiastNeedInput(BaseException):
    """Replay mode: the program needs an answer that has not been typed yet."""

    def __init__(self, prompt):
        super().__init__(prompt)
        self.prompt = prompt


_answers = []
_in_callback = False


def _input(prompt=""):
    prompt = "" if prompt is None else str(prompt)
    _sys.stdout.write(prompt)
    _sys.stdout.flush()
    if _answers:
        value = _answers.pop(0)
    elif _bridge.input_mode() == "replay":
        if _in_callback:
            raise RuntimeError(
                "input() cannot be used inside a button or timer function in this browser. "
                "Use an Entry box and entry.get() instead."
            )
        raise _GiastNeedInput(prompt)
    else:
        value = _bridge.read_input(prompt)
        if value is None:
            raise EOFError("No answer was typed for input().")
    value = str(value).replace("\r", "").split("\n")[0][:_MAX_INPUT]
    _sys.stdout.write(value + "\n")
    _sys.stdout.flush()
    return value


_builtins.input = _input


# ---------------------------------------------------------------- turtle detection
# The page shows the Turtle drawing panel only for programs that use turtle.
# The running program itself reports it; the code text is never searched.
# Every import the student's code makes goes through __import__, so
# "import turtle", "import turtle as t", "from turtle import *" and
# __import__("turtle") are all seen the moment they run. A drawing command
# made by the turtle module (e.g. after importlib.import_module("turtle"))
# also counts.
_turtle_used = False
_real_import = _builtins.__import__


def _mark_turtle_used():
    global _turtle_used
    if not _turtle_used:
        _turtle_used = True
        try:
            _bridge.turtle_used()
        except BaseException:  # noqa: BLE001 - a bridge without turtle_used(): the result flag still says so
            pass


def _tracking_import(name, globals=None, locals=None, fromlist=(), level=0):
    if level == 0 and isinstance(name, str) and (name == "turtle" or name.startswith("turtle.")):
        _mark_turtle_used()
    return _real_import(name, globals, locals, fromlist, level)


def _line_of(exc):
    if isinstance(exc, SyntaxError) and exc.filename == _current_file:
        return exc.lineno
    line = None
    for frame in _traceback.extract_tb(exc.__traceback__):
        if frame.filename == _current_file:
            line = frame.lineno
    return line


def _format(exc):
    frames = [f for f in _traceback.extract_tb(exc.__traceback__) if f.filename in _student_files]
    parts = []
    if frames:
        parts.append("Traceback (most recent call last):\n")
        parts.extend(_traceback.format_list(frames))
    parts.extend(_traceback.format_exception_only(type(exc), exc))
    return "".join(parts)


def _error(exc):
    return {"ok": False, "type": type(exc).__name__, "message": str(exc), "line": _line_of(exc),
            "traceback": _format(exc)}


def _tk():
    return _sys.modules.get("tkinter")


def _gui_open():
    tk = _tk()
    return bool(tk is not None and tk._is_open())


def _flush_all(result):
    import turtle

    if turtle._drawn():
        _mark_turtle_used()
    try:
        turtle._flush()
    except BaseException as exc:  # noqa: BLE001
        if result.get("ok"):
            result = _error(exc)
    tk = _tk()
    if tk is not None:
        try:
            tk._flush()
        except BaseException as exc:  # noqa: BLE001
            if result.get("ok"):
                result = _error(exc)
    _sys.stdout.flush()
    _sys.stderr.flush()
    return result


def _new_namespace():
    return {"__name__": "__main__", "__builtins__": _builtins, "__file__": _FILENAME}


# ---------------------------------------------------------------- notebook cells
_cells_namespace = _new_namespace()
_before_cell = None  # replay mode: a copy of the namespace from before the cell, for running it again


def _starts_new_drawing(tree):
    """
    A cell that imports turtle starts a new drawing, so running it again does not
    draw on top of the old picture. A cell that works with a turtle made in an
    earlier cell always adds to the drawing, even if it repeats the import.
    """
    import turtle

    imports = any(
        (isinstance(node, _ast.Import) and any(a.name == "turtle" for a in node.names))
        or (isinstance(node, _ast.ImportFrom) and node.module == "turtle")
        for node in tree.body
    )
    if not imports:
        return False
    names = [n for n in _ast.walk(tree) if isinstance(n, _ast.Name)]
    made_here = {n.id for n in names if isinstance(n.ctx, _ast.Store)}
    return not any(isinstance(_cells_namespace.get(n.id), turtle.Turtle) for n in names if n.id not in made_here)


def _copy_state(state):
    """Copy the learner's data (lists, dictionaries, objects). Things that cannot be copied are shared."""
    memo = {}

    def copy_value(value):
        nonlocal memo
        if type(value).__module__.split(".")[0] == "tkinter":
            return value
        trial = dict(memo)
        try:
            copied = _copy.deepcopy(value, trial)
        except Exception:  # noqa: BLE001 - modules, generators, open files ...
            return value
        memo = trial
        return copied

    return [{key: copy_value(value) for key, value in part.items()} for part in state]


def _prepare_replay(first):
    """Replay mode runs a cell again for every answer: put back what the cell changed the time before."""
    global _before_cell
    import turtle

    if first:
        _before_cell = _copy_state([_cells_namespace, turtle._get_state()])
    elif _before_cell is not None:
        names, drawing = _copy_state(_before_cell)
        _cells_namespace.clear()
        _cells_namespace.update(names)
        turtle._set_state(drawing)


def _run_cell(code, result):
    """Run one cell. Like Jupyter, a last line that is just a value (e.g. "total") shows that value."""
    import turtle

    # Until the cell is known to start a new drawing, count its commands as an addition.
    turtle._begin_cell(False)
    tree = _ast.parse(code, _current_file)
    if _starts_new_drawing(tree):
        turtle._begin_cell(True)
    last = tree.body.pop() if tree.body and isinstance(tree.body[-1], _ast.Expr) else None
    exec(compile(tree, _current_file, "exec"), _cells_namespace)
    if last is not None:
        value = eval(compile(_ast.Expression(last.value), _current_file, "eval"), _cells_namespace)
        if value is not None and not code.rstrip().endswith(";"):
            result["value"] = repr(value)[:_MAX_VALUE]


def _giast_run(code, options_json="{}"):
    import turtle

    global _answers, _turtle_used, _current_file
    _turtle_used = False
    opts = _json.loads(options_json or "{}")
    _answers = [str(a) for a in opts.get("answers", [])]
    cell = opts.get("cell")
    if cell and _bridge.input_mode() == "replay":
        _prepare_replay(first=not _answers)
    if opts.get("seed") is not None:
        import random

        random.seed(int(opts["seed"]))
    if cell:
        # The page shows "<cell-3>" as the number the cell has on the page.
        _current_file = f"<cell-{int(cell)}>"
        _student_files.add(_current_file)
        try:
            import tkinter

            tkinter._begin_cell(int(opts.get("run") or 1))
        except Exception:  # noqa: BLE001 - a session without the CodeLab Browser GUI
            pass
    else:
        _current_file = _FILENAME
        turtle._reset_module()
        tk = _tk()
        if tk is not None:
            tk._reset()
    result = {"ok": True}
    _builtins.__import__ = _tracking_import
    try:
        if cell:
            _run_cell(code, result)
        else:
            exec(compile(code, _FILENAME, "exec"), _new_namespace())
    except SystemExit:
        pass
    except _GiastNeedInput as need:
        result = {"ok": False, "type": "__giast_need_input__", "prompt": need.prompt,
                  "message": "waiting for input", "line": None, "traceback": ""}
    except BaseException as exc:  # noqa: BLE001 - report every student error
        if type(exc).__name__ == "_GiastMainloop":
            result = {"ok": True}
        else:
            result = _error(exc)
    finally:
        _builtins.__import__ = _real_import
        result = _flush_all(result)
    if _gui_open():
        result["gui"] = True
    if _turtle_used:
        result["turtle"] = True
    return _json.dumps(result)


def _callback(fn):
    """Run one GUI callback like Tk does: errors are printed, the window stays open."""
    global _in_callback
    _in_callback = True
    try:
        fn()
    except SystemExit:
        tk = _tk()
        if tk is not None and tk._state.root is not None:
            tk._state.root.destroy()
    except BaseException as exc:  # noqa: BLE001
        if type(exc).__name__ == "_GiastMainloop":
            pass
        else:
            _sys.stderr.write("Exception in Tkinter callback\n" + _format(exc))
    finally:
        _in_callback = False
        _flush_all({"ok": True})
    return _gui_open()


def _giast_gui_event(event_json):
    tk = _tk()
    if tk is None:
        return False
    event = _json.loads(event_json)
    return _callback(lambda: tk._dispatch(event))


def _giast_gui_fire(token):
    tk = _tk()
    if tk is None:
        return False
    return _callback(lambda: tk._fire_after(int(token)))


def _giast_gui_input(widget_id, value):
    tk = _tk()
    if tk is not None:
        tk._set_input(int(widget_id), str(value)[:10000])
