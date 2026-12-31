"""
CodeLab Browser GUI: a Tkinter-style compatibility layer for GIAST CodeLab.

This is NOT the real Tkinter. Real Tkinter needs a desktop windowing system,
which a web page does not have. This module keeps the everyday Tkinter API used
in the GIAST Foundation Program (Weeks 49-56) and draws the window with safe
HTML/SVG inside the Python Lab page:

    import tkinter as tk
    window = tk.Tk(); window.title("My First Window"); window.geometry("400x300")
    tk.Label(window, text="Name:").pack()
    entry = tk.Entry(window); entry.pack()
    tk.Button(window, text="Submit", command=on_submit).pack()
    window.mainloop()

Supported: Tk, Frame, Label, Button, Entry, Canvas, Listbox, Text (basic),
StringVar/IntVar/DoubleVar/BooleanVar, pack/grid/place (simplified layout),
config/configure/cget/["option"], get/insert/delete, command callbacks,
bind() for keyboard and mouse clicks, after()/after_cancel(), destroy(),
Canvas create_rectangle/oval/line/text/polygon, coords, move, itemconfig,
delete, find_all, find_withtag, and tkinter.messagebox.showinfo/showwarning/showerror.

Differences from real Tkinter (shown to students in docs/PYTHON_LAB.md):
* mainloop() opens the window and ends the main program; code written after
  mainloop() does not run (in real Tkinter it runs after the window closes).
* Layout is simplified: widgets stack (pack), sit in a grid (grid) or are
  placed by x/y (place), but fine pack options such as expand are approximate.
* Anything else raises TclError with a clear message instead of silently
  doing nothing.
"""

import json as _json

import _giast_bridge as _bridge  # provided by the Python Lab worker

END = "end"
INSERT = "insert"
LEFT, RIGHT, TOP, BOTTOM = "left", "right", "top", "bottom"
X, Y, BOTH, NONE = "x", "y", "both", "none"
N, S, E, W, NE, NW, SE, SW, CENTER = "n", "s", "e", "w", "ne", "nw", "se", "sw", "center"
NSEW = "nsew"
HORIZONTAL, VERTICAL = "horizontal", "vertical"
RAISED, SUNKEN, FLAT, RIDGE, GROOVE, SOLID = "raised", "sunken", "flat", "ridge", "groove", "solid"
NORMAL, DISABLED, ACTIVE, HIDDEN = "normal", "disabled", "active", "hidden"
SINGLE, BROWSE, MULTIPLE, EXTENDED = "single", "browse", "multiple", "extended"
WORD, CHAR = "word", "char"
TRUE, FALSE, YES, NO = 1, 0, 1, 0
ALL = "all"

TkVersion = 8.6
TclVersion = 8.6
BROWSER_GUI = True  # lets programs check they run in the CodeLab Browser GUI

_MAX_WIDGETS = 500
_MAX_ITEMS = 5000
_MAX_AFTERS = 200
_MIN_AFTER_MS = 10


class TclError(Exception):
    """Raised for things the CodeLab Browser GUI cannot do."""


def _unsupported(what):
    raise TclError(
        f"{what} is not available in the CodeLab Browser GUI (a Tkinter-style "
        "compatibility layer, not the real Tkinter). See the Python Lab help for what works."
    )


# ------------------------------------------------------------------ state
class _State:
    def __init__(self):
        self.root = None
        self.widgets = {}
        self.next_id = 1
        self.afters = {}
        self.next_after = 1
        self.bindings = []  # (widget_id, sequence, func)
        self.dialogs = []
        self.open = False
        self.dirty = False
        self.run = 0  # the notebook cell run that opened the window (0 = ordinary program)


_state = _State()
_run = 0  # the notebook cell run in progress (0 = ordinary program)


def _begin_cell(run):
    """Called before every notebook cell: windows stay open, so later cells can add widgets to them."""
    global _run
    _run = run


def _reset():
    """Called by the Python Lab harness before every run."""
    global _state
    for token in list(_state.afters):
        try:
            _bridge.after_cancel(token)
        except Exception:  # noqa: BLE001
            pass
    _state = _State()


def _is_open():
    return _state.open and _state.root is not None


def _new_id(widget):
    if len(_state.widgets) >= _MAX_WIDGETS:
        raise TclError("Too many widgets (more than 500). Is a loop creating widgets forever?")
    wid = _state.next_id
    _state.next_id += 1
    _state.widgets[wid] = widget
    return wid


def _mark():
    _state.dirty = True


# ------------------------------------------------------------------ variables
class Variable:
    _default = ""

    def __init__(self, master=None, value=None, name=None):
        self._value = self._default if value is None else value
        self._traces = []

    def get(self):
        return self._value

    def set(self, value):
        self._value = value
        _mark()
        for cb in list(self._traces):
            cb("", "", "write")

    def trace_add(self, mode, callback):
        self._traces.append(callback)
        return str(len(self._traces))

    def __str__(self):
        return f"PY_VAR{id(self)}"


class StringVar(Variable):
    _default = ""

    def get(self):
        return str(self._value)


class IntVar(Variable):
    _default = 0

    def get(self):
        v = self._value
        if isinstance(v, str):
            v = v.strip()
            try:
                return int(v)
            except ValueError:
                return int(float(v))
        return int(v)


class DoubleVar(Variable):
    _default = 0.0

    def get(self):
        return float(self._value)


class BooleanVar(Variable):
    _default = False

    def get(self):
        return bool(self._value)


# ------------------------------------------------------------------ events
class Event:
    def __init__(self, widget=None, keysym="", char="", x=0, y=0):
        self.widget = widget
        self.keysym = keysym
        self.char = char
        self.keycode = ord(char) if len(char) == 1 else 0
        self.x = x
        self.y = y
        self.x_root = x
        self.y_root = y
        self.num = 1
        self.type = "KeyPress" if keysym else "ButtonPress"

    def __repr__(self):
        return f"<Event keysym={self.keysym!r} char={self.char!r} x={self.x} y={self.y}>"


_OPTION_ALIASES = {"bg": "background", "fg": "foreground"}
_COMMON_OPTIONS = {
    "text", "background", "foreground", "font", "width", "height", "padx", "pady", "relief",
    "borderwidth", "bd", "command", "textvariable", "state", "anchor", "justify", "wraplength",
    "show", "highlightthickness", "cursor", "activebackground", "activeforeground", "image",
    "selectmode", "wrap", "takefocus", "highlightbackground", "highlightcolor", "insertbackground",
    "disabledforeground", "underline", "compound", "name", "class_", "value", "variable", "exportselection",
}


def _norm_opts(kw):
    out = {}
    for k, v in kw.items():
        k = _OPTION_ALIASES.get(k, k)
        if k not in _COMMON_OPTIONS:
            raise TclError(f'unknown option "-{k}" (the CodeLab Browser GUI does not support it)')
        if k == "image" and v not in (None, ""):
            _unsupported("Images in widgets (image=...)")
        out[k] = v
    return out


def _font_json(font):
    if font is None:
        return None
    if isinstance(font, str):
        parts = font.split()
        font = tuple(parts) if parts else font
    if isinstance(font, (tuple, list)):
        family = str(font[0]) if len(font) > 0 else "Arial"
        size = 12
        if len(font) > 1:
            try:
                size = int(font[1])
            except (TypeError, ValueError):
                size = 12
        style = " ".join(str(s) for s in font[2:]) if len(font) > 2 else ""
        return {"family": family, "size": max(6, min(abs(size), 96)), "style": style}
    return None


# ------------------------------------------------------------------ widgets
class Misc:
    _type = "widget"

    def __init__(self, master=None, cnf=None, **kw):
        if master is None:
            master = _default_root()
        if not isinstance(master, Misc):
            raise TclError("The first argument of a widget must be its window or frame, e.g. tk.Label(window, text='Hi')")
        if cnf:
            kw = {**cnf, **kw}
        self.master = master
        self._opts = _norm_opts(kw)
        self._layout = None
        self._destroyed = False
        self._id = _new_id(self)
        self.children = {}
        master.children[str(self._id)] = self
        self._init()
        _mark()

    def _init(self):
        pass

    # options
    def configure(self, cnf=None, **kw):
        if cnf is None and not kw:
            return {k: v for k, v in self._opts.items()}
        if cnf:
            kw = {**cnf, **kw}
        self._opts.update(_norm_opts(kw))
        _mark()

    config = configure

    def cget(self, key):
        key = _OPTION_ALIASES.get(key, key)
        if key == "text" and isinstance(self._opts.get("textvariable"), Variable):
            return self._opts["textvariable"].get()
        return self._opts.get(key, "")

    def __getitem__(self, key):
        return self.cget(key)

    def __setitem__(self, key, value):
        self.configure(**{key: value})

    # geometry
    def pack(self, cnf=None, **kw):
        if cnf:
            kw = {**cnf, **kw}
        self._layout = {"mgr": "pack", "side": kw.get("side", TOP), "fill": kw.get("fill", NONE),
                        "expand": bool(kw.get("expand", False)), "padx": _pad(kw.get("padx", 0)),
                        "pady": _pad(kw.get("pady", 0)), "anchor": kw.get("anchor", CENTER),
                        "ipadx": _pad(kw.get("ipadx", 0)), "ipady": _pad(kw.get("ipady", 0))}
        _mark()

    def grid(self, cnf=None, **kw):
        if cnf:
            kw = {**cnf, **kw}
        self._layout = {"mgr": "grid", "row": int(kw.get("row", 0)), "column": int(kw.get("column", 0)),
                        "rowspan": int(kw.get("rowspan", 1)), "columnspan": int(kw.get("columnspan", 1)),
                        "sticky": str(kw.get("sticky", "")), "padx": _pad(kw.get("padx", 0)),
                        "pady": _pad(kw.get("pady", 0))}
        _mark()

    def place(self, cnf=None, **kw):
        if cnf:
            kw = {**cnf, **kw}
        if "relx" in kw or "rely" in kw:
            self._layout = {"mgr": "place", "relx": float(kw.get("relx", 0)), "rely": float(kw.get("rely", 0)),
                            "x": int(kw.get("x", 0)), "y": int(kw.get("y", 0)), "anchor": kw.get("anchor", NW)}
        else:
            self._layout = {"mgr": "place", "x": int(kw.get("x", 0)), "y": int(kw.get("y", 0)), "anchor": kw.get("anchor", NW)}
        _mark()

    def pack_forget(self):
        self._layout = None
        _mark()

    grid_forget = pack_forget
    place_forget = pack_forget

    def grid_columnconfigure(self, index, **kw):
        pass

    def grid_rowconfigure(self, index, **kw):
        pass

    columnconfigure = grid_columnconfigure
    rowconfigure = grid_rowconfigure

    def pack_propagate(self, flag=None):
        pass

    grid_propagate = pack_propagate

    # events
    def bind(self, sequence=None, func=None, add=None):
        if sequence is None or func is None:
            return ""
        seq = _parse_sequence(sequence)
        if not callable(func):
            raise TclError("bind() needs a function, e.g. window.bind('<Up>', go_up) (no brackets after go_up)")
        if not add:
            _state.bindings = [b for b in _state.bindings if not (b[0] == self._id and b[1] == seq)]
        _state.bindings.append((self._id, seq, func))
        _mark()
        return f"bind{len(_state.bindings)}"

    def bind_all(self, sequence=None, func=None, add=None):
        return _default_root().bind(sequence, func, add)

    def unbind(self, sequence, funcid=None):
        seq = _parse_sequence(sequence)
        _state.bindings = [b for b in _state.bindings if not (b[0] == self._id and b[1] == seq)]
        _mark()

    def after(self, ms, func=None, *args):
        if func is None:
            _unsupported("after(ms) without a function (it would freeze the page)")
        if not callable(func):
            raise TclError("after() needs a function, e.g. window.after(1000, tick) (no brackets after tick)")
        if len(_state.afters) >= _MAX_AFTERS:
            raise TclError("Too many after() timers waiting (more than 200). Does each tick start more than one new timer?")
        token = _state.next_after
        _state.next_after += 1
        _state.afters[token] = (func, args)
        _bridge.after(max(_MIN_AFTER_MS, int(ms)), token)
        return f"after#{token}"

    def after_idle(self, func, *args):
        return self.after(_MIN_AFTER_MS, func, *args)

    def after_cancel(self, ident):
        try:
            token = int(str(ident).split("#")[-1])
        except ValueError:
            return
        if _state.afters.pop(token, None) is not None:
            _bridge.after_cancel(token)

    def focus_set(self):
        pass

    focus = focus_set
    focus_force = focus_set

    def update(self):
        pass

    update_idletasks = update

    def winfo_width(self):
        return int(self._opts.get("width") or (self._w if isinstance(self, Tk) else 1))

    def winfo_height(self):
        return int(self._opts.get("height") or (self._h if isinstance(self, Tk) else 1))

    def winfo_exists(self):
        return 0 if self._destroyed else 1

    def winfo_children(self):
        return [w for w in self.children.values() if not w._destroyed]

    def destroy(self):
        for child in list(self.children.values()):
            child.destroy()
        self._destroyed = True
        _state.widgets.pop(self._id, None)
        _state.bindings = [b for b in _state.bindings if b[0] != self._id]
        self.master.children.pop(str(self._id), None)
        _mark()

    def _json(self):
        o = self._opts
        tv = o.get("textvariable")
        text = tv.get() if isinstance(tv, Variable) else o.get("text", "")
        d = {"id": self._id, "type": self._type, "parent": self.master._id if self.master is not None else None,
             "layout": self._layout, "text": str(text) if text is not None else "",
             "bg": o.get("background"), "fg": o.get("foreground"), "font": _font_json(o.get("font")),
             "width": o.get("width"), "height": o.get("height"), "state": o.get("state", NORMAL),
             "relief": o.get("relief"), "padx": o.get("padx"), "pady": o.get("pady"),
             "anchor": o.get("anchor"), "justify": o.get("justify"), "wraplength": o.get("wraplength"),
             "keys": sorted({b[1]["key"] for b in _state.bindings if b[0] == self._id and b[1]["kind"] == "key"}),
             "clicks": any(b[0] == self._id and b[1]["kind"] == "click" for b in _state.bindings)}
        self._extra_json(d)
        return d

    def _extra_json(self, d):
        pass


def _pad(v):
    if isinstance(v, (tuple, list)):
        return [int(v[0]), int(v[1])] if len(v) > 1 else [int(v[0]), int(v[0])]
    return [int(v), int(v)]


class Tk(Misc):
    _type = "tk"

    def __init__(self, screenName=None, baseName=None, className="Tk", useTk=True, sync=False, use=None):
        if _run and _state.root is not None and _state.run != _run:
            _reset()  # notebook: a new window replaces the one an earlier cell opened
        if _state.root is not None and not _state.root._destroyed:
            raise TclError("Only one tk.Tk() window can be open in the CodeLab Browser GUI. Use tk.Frame for extra areas.")
        self.master = None
        self._opts = {}
        self._layout = None
        self._destroyed = False
        self.children = {}
        self._title = "tk"
        self._w, self._h = 400, 300
        self._id = _new_id(self)
        _state.root = self
        _state.open = True
        _state.run = _run
        _mark()

    def title(self, string=None):
        if string is None:
            return self._title
        self._title = str(string)[:120]
        _mark()

    wm_title = title

    def geometry(self, newGeometry=None):
        if newGeometry is None:
            return f"{self._w}x{self._h}"
        g = str(newGeometry).split("+")[0]
        if "x" in g:
            w, h = g.split("x", 1)
            try:
                self._w = max(100, min(int(w), 1200))
                self._h = max(60, min(int(h), 900))
            except ValueError:
                raise TclError(f'bad geometry specifier "{newGeometry}" (use a size like "400x300")')
        _mark()

    wm_geometry = geometry

    def resizable(self, width=None, height=None):
        pass

    def minsize(self, width=None, height=None):
        pass

    maxsize = minsize

    def iconbitmap(self, *a, **k):
        pass

    def iconphoto(self, *a, **k):
        pass

    def attributes(self, *a, **k):
        pass

    wm_attributes = attributes

    def protocol(self, name=None, func=None):
        pass

    def mainloop(self, n=0):
        _state.open = True
        _mark()
        raise _GiastMainloop()

    def quit(self):
        self.destroy()

    def destroy(self):
        for child in list(self.children.values()):
            child.destroy()
        self._destroyed = True
        _state.open = False
        for token in list(_state.afters):
            _bridge.after_cancel(token)
        _state.afters.clear()
        _state.bindings = []
        _mark()

    def _extra_json(self, d):
        d["title"] = self._title
        d["w"] = self._w
        d["h"] = self._h


class _GiastMainloop(BaseException):
    """Ends the main program when mainloop() is reached (the window stays open)."""


def mainloop(n=0):
    if _state.root is None:
        raise TclError("There is no window yet. Create one first: window = tk.Tk()")
    _state.root.mainloop()


def _default_root():
    if _state.root is None or _state.root._destroyed:
        Tk()
    return _state.root


class Frame(Misc):
    _type = "frame"


class LabelFrame(Misc):
    _type = "labelframe"


class Toplevel(Misc):
    def __init__(self, *a, **k):
        _unsupported("tk.Toplevel (a second window)")


class Label(Misc):
    _type = "label"


class Message(Label):
    _type = "label"


class Button(Misc):
    _type = "button"

    def invoke(self):
        cmd = self._opts.get("command")
        if callable(cmd):
            return cmd()

    def flash(self):
        pass


class Entry(Misc):
    _type = "entry"

    def _init(self):
        tv = self._opts.get("textvariable")
        self._value = tv.get() if isinstance(tv, Variable) else ""

    def get(self):
        tv = self._opts.get("textvariable")
        if isinstance(tv, Variable):
            return str(tv.get())
        return self._value

    def _set(self, value):
        tv = self._opts.get("textvariable")
        if isinstance(tv, Variable):
            tv.set(value)
        self._value = value
        _mark()

    def _index(self, index):
        if index in (END, "end"):
            return len(self.get())
        if index in (INSERT, "insert"):
            return len(self.get())
        try:
            return max(0, min(int(index), len(self.get())))
        except (TypeError, ValueError):
            raise TclError(f'bad entry index "{index}" (use 0 or tk.END)')

    def insert(self, index, string):
        v = self.get()
        i = self._index(index)
        self._set(v[:i] + str(string) + v[i:])

    def delete(self, first, last=None):
        v = self.get()
        i = self._index(first)
        j = i + 1 if last is None else self._index(last)
        self._set(v[:i] + v[j:])

    def _extra_json(self, d):
        d["value"] = self.get()
        d["show"] = self._opts.get("show")




class Text(Misc):
    _type = "text"

    def _init(self):
        self._value = ""

    def _index(self, index):
        s = str(index)
        if s in ("end", END):
            return len(self._value)
        if s in ("1.0", "0.0"):
            return 0
        if "." in s:
            line, col = s.split(".", 1)
            try:
                line, col = int(line), int(col)
            except ValueError:
                raise TclError(f'bad text index "{index}" (use "1.0" or tk.END)')
            lines = self._value.split("\n")
            pos = sum(len(x) + 1 for x in lines[: max(0, line - 1)])
            return min(len(self._value), pos + col)
        raise TclError(f'bad text index "{index}" (use "1.0" or tk.END)')

    def get(self, first="1.0", last=END):
        i, j = self._index(first), self._index(last)
        out = self._value[i:j]
        return out + "\n" if last in (END, "end") else out

    def insert(self, index, chars, *tags):
        i = self._index(index)
        self._value = self._value[:i] + str(chars) + self._value[i:]
        _mark()

    def delete(self, first, last=None):
        i = self._index(first)
        j = i + 1 if last is None else self._index(last)
        self._value = self._value[:i] + self._value[j:]
        _mark()

    def see(self, index):
        pass

    def _extra_json(self, d):
        d["value"] = self._value


class Listbox(Misc):
    _type = "listbox"

    def _init(self):
        self._items = []
        self._selected = []

    def _index(self, index):
        if index in (END, "end"):
            return len(self._items)
        try:
            return int(index)
        except (TypeError, ValueError):
            raise TclError(f'bad listbox index "{index}" (use a number or tk.END)')

    def insert(self, index, *elements):
        i = self._index(index)
        for k, e in enumerate(elements):
            self._items.insert(i + k, str(e))
        _mark()

    def delete(self, first, last=None):
        i = self._index(first)
        j = i if last is None else self._index(last)
        if last in (END, "end"):
            j = len(self._items) - 1
        del self._items[i:j + 1]
        self._selected = [s for s in self._selected if s < len(self._items)]
        _mark()

    def get(self, first, last=None):
        i = self._index(first)
        if last is None:
            return self._items[i]
        j = len(self._items) - 1 if last in (END, "end") else self._index(last)
        return tuple(self._items[i:j + 1])

    def size(self):
        return len(self._items)

    def curselection(self):
        return tuple(self._selected)

    def selection_set(self, first, last=None):
        self._selected = [self._index(first)]
        _mark()

    select_set = selection_set

    def selection_clear(self, first=0, last=None):
        self._selected = []
        _mark()

    select_clear = selection_clear

    def _extra_json(self, d):
        d["items"] = self._items[:500]
        d["selected"] = self._selected


class Canvas(Misc):
    _type = "canvas"

    def _init(self):
        self._items = {}
        self._order = []
        self._next = 1

    def _new(self, kind, coords, kw):
        if sum(len(c._items) for c in _state.widgets.values() if isinstance(c, Canvas)) >= _MAX_ITEMS:
            raise TclError("Too many shapes on the canvas (more than 5000). Delete old shapes with canvas.delete(...).")
        flat = _flatten(coords)
        need = {"rectangle": 4, "oval": 4, "line": 4, "text": 2, "polygon": 6, "arc": 4}[kind]
        if len(flat) < need or (kind in ("line", "polygon") and len(flat) % 2):
            raise TclError(f"create_{kind}() needs at least {need} numbers for its coordinates")
        opts = {}
        for k, v in kw.items():
            if k in ("fill", "outline", "width", "text", "font", "anchor", "tags", "dash", "state", "smooth",
                     "arrow", "start", "extent", "style", "justify", "capstyle", "joinstyle", "activefill"):
                opts[k] = v
            elif k == "image":
                _unsupported("Canvas images (create_image)")
            else:
                raise TclError(f'unknown option "-{k}" for create_{kind}()')
        tags = opts.pop("tags", ())
        if isinstance(tags, str):
            tags = tuple(tags.split())
        iid = self._next
        self._next += 1
        self._items[iid] = {"kind": kind, "coords": flat, "opts": opts, "tags": tuple(tags)}
        self._order.append(iid)
        _mark()
        return iid

    def create_rectangle(self, *coords, **kw):
        return self._new("rectangle", coords, kw)

    def create_oval(self, *coords, **kw):
        return self._new("oval", coords, kw)

    def create_line(self, *coords, **kw):
        return self._new("line", coords, kw)

    def create_polygon(self, *coords, **kw):
        return self._new("polygon", coords, kw)

    def create_arc(self, *coords, **kw):
        return self._new("arc", coords, kw)

    def create_text(self, *coords, **kw):
        return self._new("text", coords, kw)

    def create_image(self, *a, **k):
        _unsupported("Canvas images (create_image)")

    def create_window(self, *a, **k):
        _unsupported("canvas.create_window")

    def _find(self, tag_or_id):
        if tag_or_id in (ALL, "all"):
            return list(self._order)
        if isinstance(tag_or_id, int):
            return [tag_or_id] if tag_or_id in self._items else []
        s = str(tag_or_id)
        if s.isdigit():
            n = int(s)
            return [n] if n in self._items else []
        return [i for i in self._order if s in self._items[i]["tags"]]

    def delete(self, *tags):
        for t in tags:
            for i in self._find(t):
                self._items.pop(i, None)
                if i in self._order:
                    self._order.remove(i)
        _mark()

    def coords(self, tag_or_id, *coords):
        ids = self._find(tag_or_id)
        if not ids:
            return []
        if coords:
            flat = _flatten(coords)
            self._items[ids[0]]["coords"] = flat
            _mark()
        return list(self._items[ids[0]]["coords"])

    def move(self, tag_or_id, dx, dy):
        for i in self._find(tag_or_id):
            c = self._items[i]["coords"]
            self._items[i]["coords"] = [v + (dx if k % 2 == 0 else dy) for k, v in enumerate(c)]
        _mark()

    def moveto(self, tag_or_id, x=0, y=0):
        for i in self._find(tag_or_id):
            c = self._items[i]["coords"]
            dx, dy = float(x) - min(c[0::2]), float(y) - min(c[1::2])
            self._items[i]["coords"] = [v + (dx if k % 2 == 0 else dy) for k, v in enumerate(c)]
        _mark()

    def itemconfigure(self, tag_or_id, **kw):
        for i in self._find(tag_or_id):
            for k, v in kw.items():
                if k == "tags":
                    self._items[i]["tags"] = tuple(v.split()) if isinstance(v, str) else tuple(v)
                else:
                    self._items[i]["opts"][k] = v
        _mark()

    itemconfig = itemconfigure

    def itemcget(self, tag_or_id, option):
        ids = self._find(tag_or_id)
        return self._items[ids[0]]["opts"].get(option, "") if ids else ""

    def find_all(self):
        return tuple(self._order)

    def find_withtag(self, tag_or_id):
        return tuple(self._find(tag_or_id))

    def gettags(self, tag_or_id):
        ids = self._find(tag_or_id)
        return self._items[ids[0]]["tags"] if ids else ()

    def bbox(self, tag_or_id):
        ids = self._find(tag_or_id)
        if not ids:
            return None
        xs = [v for i in ids for v in self._items[i]["coords"][0::2]]
        ys = [v for i in ids for v in self._items[i]["coords"][1::2]]
        return (int(min(xs)), int(min(ys)), int(max(xs)), int(max(ys)))

    def find_overlapping(self, x1, y1, x2, y2):
        out = []
        for i in self._order:
            c = self._items[i]["coords"]
            bx1, bx2 = min(c[0::2]), max(c[0::2])
            by1, by2 = min(c[1::2]), max(c[1::2])
            if bx1 <= x2 and bx2 >= x1 and by1 <= y2 and by2 >= y1:
                out.append(i)
        return tuple(out)

    def tag_raise(self, tag_or_id, above=None):
        for i in self._find(tag_or_id):
            self._order.remove(i)
            self._order.append(i)
        _mark()

    lift = tag_raise

    def tag_lower(self, tag_or_id, below=None):
        for i in reversed(self._find(tag_or_id)):
            self._order.remove(i)
            self._order.insert(0, i)
        _mark()

    def tag_bind(self, *a, **k):
        _unsupported("canvas.tag_bind (bind on the whole canvas with canvas.bind('<Button-1>', ...) instead)")

    def _extra_json(self, d):
        items = []
        for i in self._order:
            it = self._items[i]
            o = {}
            for k, v in it["opts"].items():
                if k == "font":
                    o[k] = _font_json(v)
                elif isinstance(v, (str, int, float, bool)) or v is None:
                    o[k] = v
                elif isinstance(v, (tuple, list)):
                    o[k] = [x for x in v if isinstance(x, (int, float))]
                else:
                    o[k] = str(v)
            items.append({"id": i, "kind": it["kind"], "coords": [round(float(c), 2) for c in it["coords"]],
                          "opts": o, "tags": list(it["tags"])})
        d["items"] = items


def _flatten(coords):
    flat = []
    for c in coords:
        if isinstance(c, (tuple, list)):
            flat.extend(_flatten(c))
        else:
            try:
                flat.append(float(c))
            except (TypeError, ValueError):
                raise TclError(f"Canvas coordinates must be numbers, not {c!r}")
    return flat


# ------------------------------------------------------------------ sequences
_KEY_ALIASES = {"Key": "*", "KeyPress": "*", "KeyRelease": None}


def _parse_sequence(sequence):
    s = str(sequence).strip()
    if len(s) == 1:
        return {"kind": "key", "key": s}
    if s.startswith("<") and s.endswith(">"):
        inner = s[1:-1]
        if inner in ("Button-1", "Button", "1", "ButtonPress-1", "ButtonPress", "Button-3", "Button-2"):
            return {"kind": "click", "key": inner}
        if inner in _KEY_ALIASES:
            if _KEY_ALIASES[inner] is None:
                _unsupported("<KeyRelease> bindings")
            return {"kind": "key", "key": "*"}
        for prefix in ("KeyPress-", "Key-"):
            if inner.startswith(prefix):
                return {"kind": "key", "key": inner[len(prefix):]}
        if inner.startswith(("Motion", "B1-Motion", "Enter", "Leave", "Configure", "MouseWheel", "Double", "Control", "Alt", "Shift")):
            _unsupported(f"The event {s}")
        return {"kind": "key", "key": inner}
    _unsupported(f"The event {s!r}")


def _dispatch(event):
    """Run the Python callbacks for one GUI event from the page."""
    kind = event.get("kind")
    if kind == "command":
        w = _state.widgets.get(int(event.get("widget", 0)))
        if isinstance(w, Button) and w._opts.get("state") != DISABLED:
            cmd = w._opts.get("command")
            if callable(cmd):
                cmd()
        elif isinstance(w, Listbox):
            pass
    elif kind == "select":
        w = _state.widgets.get(int(event.get("widget", 0)))
        if isinstance(w, Listbox):
            idx = int(event.get("index", -1))
            w._selected = [idx] if 0 <= idx < len(w._items) else []
            _mark()
    elif kind == "key":
        keysym = str(event.get("keysym", ""))
        char = str(event.get("char", ""))[:1]
        for wid, seq, func in list(_state.bindings):
            if seq["kind"] == "key" and (seq["key"] == "*" or seq["key"] == keysym):
                func(Event(_state.widgets.get(wid), keysym, char))
    elif kind == "click":
        wid = int(event.get("widget", 0))
        for bid, seq, func in list(_state.bindings):
            if seq["kind"] == "click" and bid == wid:
                func(Event(_state.widgets.get(wid), "", "", int(event.get("x", 0)), int(event.get("y", 0))))
    elif kind == "close":
        if _state.root is not None:
            _state.root.destroy()


def _set_input(widget_id, value):
    w = _state.widgets.get(int(widget_id))
    if isinstance(w, Entry):
        tv = w._opts.get("textvariable")
        if isinstance(tv, Variable):
            tv._value = value
        w._value = value
    elif isinstance(w, Text):
        w._value = value


def _fire_after(token):
    entry = _state.afters.pop(int(token), None)
    if entry is None:
        return
    func, args = entry
    func(*args)


def _snapshot():
    _state.dirty = False
    root = _state.root
    if root is None:
        return _json.dumps({"open": False})
    widgets = [w._json() for w in _state.widgets.values() if not w._destroyed]
    dialogs = _state.dialogs[-5:]
    return _json.dumps({"open": _is_open(), "root": root._id, "run": _state.run, "widgets": widgets, "dialogs": dialogs},
                       separators=(",", ":"), default=str)


def _flush():
    if _state.dirty or _state.root is not None:
        _bridge.gui(_snapshot())


def __getattr__(name):
    if name[:1].isupper() or name in ("ttk", "filedialog", "simpledialog", "colorchooser", "font", "scrolledtext"):
        _unsupported(f"tkinter.{name}")
    raise AttributeError(f"module 'tkinter' has no attribute {name!r}")
