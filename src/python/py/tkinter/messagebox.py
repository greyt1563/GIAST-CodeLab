"""CodeLab Browser GUI message boxes. They show a note inside the app window and do not pause the program."""
import tkinter as _tk


def _show(kind, title, message):
    _tk._state.dialogs.append({"kind": kind, "title": str(title or "")[:120], "message": str(message or "")[:1000]})
    _tk._mark()
    return "ok"


def showinfo(title=None, message=None, **options):
    return _show("info", title, message)


def showwarning(title=None, message=None, **options):
    return _show("warning", title, message)


def showerror(title=None, message=None, **options):
    return _show("error", title, message)


def _ask(name):
    def f(*a, **k):
        raise _tk.TclError(
            f"messagebox.{name}() is not available in the CodeLab Browser GUI: it would have to pause the program. "
            "Use buttons in your window instead (for example a Yes button and a No button)."
        )
    return f


askyesno = _ask("askyesno")
askokcancel = _ask("askokcancel")
askquestion = _ask("askquestion")
askretrycancel = _ask("askretrycancel")
askyesnocancel = _ask("askyesnocancel")
