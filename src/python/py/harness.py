"""
GIAST CodeLab Python Lab harness. Runs one student program and reports the
result as JSON. Loaded once per worker, before any student code.

input() asks the page for an answer through the worker bridge:
* "shared" mode (cross-origin isolated pages): the worker waits for the answer.
* "replay" mode (other browsers): when no answer is queued the program stops
  with a special signal, the page asks the student, and the program runs again
  from the start with the answers so far (random is seeded so it repeats).
"""

import builtins as _builtins
import json as _json
import sys as _sys
import traceback as _traceback

import _giast_bridge as _bridge

_FILENAME = "main.py"
_MAX_INPUT = 2000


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
    if isinstance(exc, SyntaxError) and exc.filename == _FILENAME:
        return exc.lineno
    line = None
    for frame in _traceback.extract_tb(exc.__traceback__):
        if frame.filename == _FILENAME:
            line = frame.lineno
    return line


def _format(exc):
    frames = [f for f in _traceback.extract_tb(exc.__traceback__) if f.filename == _FILENAME]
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


def _giast_run(code, options_json="{}"):
    import turtle

    global _answers, _turtle_used
    _turtle_used = False
    opts = _json.loads(options_json or "{}")
    _answers = [str(a) for a in opts.get("answers", [])]
    if opts.get("seed") is not None:
        import random

        random.seed(int(opts["seed"]))
    turtle._reset_module()
    tk = _tk()
    if tk is not None:
        tk._reset()
    namespace = {"__name__": "__main__", "__builtins__": _builtins, "__file__": _FILENAME}
    result = {"ok": True}
    _builtins.__import__ = _tracking_import
    try:
        compiled = compile(code, _FILENAME, "exec")
        exec(compiled, namespace)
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
