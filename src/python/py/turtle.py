"""
GIAST CodeLab browser turtle.

A browser-friendly replacement for Python's standard ``turtle`` module, which
needs Tk/Tkinter and a desktop window. It keeps the ordinary turtle API used in
the Young Innovators course (``import turtle``, ``t = turtle.Turtle()``,
``t.forward(100)`` ...). Python does all the maths (positions, headings,
circles, fills); the drawing commands are sent to the GIAST CodeLab canvas.

Not supported (they raise TurtleGraphicsError with a clear message):
keyboard/mouse events, timers, text/number input dialogs, background
pictures, custom shapes, undo and the Tk canvas object.
"""

import json as _json
import math as _math

from _giast_bridge import send as _send  # provided by the Python Lab worker

__all__ = [
    "Turtle", "Pen", "RawTurtle", "RawPen", "Screen", "TurtleScreen", "Vec2D",
    "TurtleGraphicsError", "Terminator",
    "done", "mainloop", "exitonclick", "bye", "bgcolor", "title", "setup",
    "screensize", "tracer", "update", "colormode", "delay", "clearscreen",
    "resetscreen", "window_width", "window_height", "turtles", "getscreen",
]

_MAX_COMMANDS = 200_000
_BATCH = 250
_WORLD_W = 800
_WORLD_H = 600


class TurtleGraphicsError(Exception):
    """Raised for turtle commands that cannot work (bad colour, unsupported feature...)."""


class Terminator(Exception):
    """Kept for compatibility with the standard turtle module."""


def _unsupported(name, why=""):
    msg = f"turtle.{name}() is not supported in GIAST CodeLab Python Lab."
    if why:
        msg += " " + why
    raise TurtleGraphicsError(msg)


# ---------------------------------------------------------------- commands
_queue = []
_count = 0


def _emit(cmd):
    global _count
    _count += 1
    if _count > _MAX_COMMANDS:
        raise TurtleGraphicsError(
            "Too many drawing commands (more than 200,000). "
            "Is there a loop that never stops, or a loop that is far too big?"
        )
    _queue.append(cmd)
    if len(_queue) >= _BATCH:
        _flush()


def _flush():
    if _queue:
        _send(_json.dumps(_queue, separators=(",", ":")))
        _queue.clear()


def _drawn():
    """True when this run made any turtle command after the automatic reset (used by Python Lab to show the drawing panel)."""
    return _count > 1


def _r(v):
    """Round coordinates so the JSON stays small."""
    return round(v, 3)


# ---------------------------------------------------------------- colours
_CSS_NAMES = frozenset("""
aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue
blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk
crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki
darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen
darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue
dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite
gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki
lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan
lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen
lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen
magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen
mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream
mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid
palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum
powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown
seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen
steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow
yellowgreen
""".split())
_HEX = frozenset("0123456789abcdefABCDEF")
_colormode = 1.0


def _css(color):
    """Turn a turtle colour (name, '#hex' or (r, g, b)) into a CSS colour, or raise like turtle does."""
    if isinstance(color, str):
        c = color.strip()
        if c.startswith("#"):
            digits = c[1:]
            if len(digits) in (3, 6, 9, 12) and all(ch in _HEX for ch in digits):
                if len(digits) in (3, 6):
                    return c.lower()
                step = len(digits) // 3
                return "#" + "".join(digits[i * step:i * step + 2] for i in range(3)).lower()
            raise TurtleGraphicsError(f"bad color string: {color}")
        name = c.replace(" ", "").lower()
        if name in _CSS_NAMES:
            return name
        raise TurtleGraphicsError(f"bad color string: {color}")
    if isinstance(color, (tuple, list)) and len(color) == 3:
        r, g, b = color
        if not all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in (r, g, b)):
            raise TurtleGraphicsError(f"bad color sequence: {color}")
        if _colormode == 1.0:
            if not all(0 <= v <= 1.0 for v in (r, g, b)):
                raise TurtleGraphicsError(
                    f"bad color sequence: {color} (colormode is 1.0, so use numbers from 0 to 1, "
                    "or call turtle.colormode(255) first)"
                )
            r, g, b = (round(255 * v) for v in (r, g, b))
        else:
            if not all(0 <= v <= 255 for v in (r, g, b)):
                raise TurtleGraphicsError(f"bad color sequence: {color} (use numbers from 0 to 255)")
            r, g, b = (round(v) for v in (r, g, b))
        return "#%02x%02x%02x" % (r, g, b)
    raise TurtleGraphicsError(f"bad color arguments: {color!r}")


def _colorargs(args):
    """Normalise the ways colours can be passed: ('red',), ((1, 0, 0),) or (1, 0, 0)."""
    if len(args) == 1:
        return args[0]
    if len(args) == 3:
        return tuple(args)
    raise TurtleGraphicsError(f"bad color arguments: {args!r}")


def _num(value, what):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise TypeError(f"{what} must be a number, not {type(value).__name__} ({value!r})")
    if value != value or value in (float("inf"), float("-inf")):
        raise ValueError(f"{what} must be a normal number, not {value!r}")
    return value


class Vec2D(tuple):
    """A 2D vector, like turtle.Vec2D: supports +, -, * and abs()."""

    def __new__(cls, x, y):
        return tuple.__new__(cls, (x, y))

    def __add__(self, other):
        return Vec2D(self[0] + other[0], self[1] + other[1])

    def __sub__(self, other):
        return Vec2D(self[0] - other[0], self[1] - other[1])

    def __mul__(self, other):
        if isinstance(other, Vec2D):
            return self[0] * other[0] + self[1] * other[1]
        return Vec2D(self[0] * other, self[1] * other)

    __rmul__ = __mul__

    def __neg__(self):
        return Vec2D(-self[0], -self[1])

    def __abs__(self):
        return _math.hypot(*self)

    def __repr__(self):
        # round first so tiny floating-point leftovers print as 0.00, not -0.00
        return "(%.2f,%.2f)" % (round(self[0], 2) + 0.0, round(self[1], 2) + 0.0)


# ---------------------------------------------------------------- screen
class _Screen:
    def __init__(self):
        self._turtles = []
        self._bg = "white"

    # --- supported
    def bgcolor(self, *args):
        if not args:
            return self._bg
        self._bg = _colorargs(args)
        _emit({"c": "bg", "col": _css(self._bg)})

    def title(self, titlestring=""):
        _emit({"c": "title", "text": str(titlestring)[:120]})

    def setup(self, width=None, height=None, startx=None, starty=None):
        global _WORLD_W, _WORLD_H
        w = _WORLD_W if width is None else _num(width, "width")
        h = _WORLD_H if height is None else _num(height, "height")
        # Fractions mean "part of the screen" in desktop turtle; keep the default world then.
        if isinstance(w, float) and w <= 1:
            w = _WORLD_W
        if isinstance(h, float) and h <= 1:
            h = _WORLD_H
        _WORLD_W, _WORLD_H = max(100, min(4000, int(w))), max(100, min(4000, int(h)))
        _emit({"c": "world", "w": _WORLD_W, "h": _WORLD_H})

    def screensize(self, canvwidth=None, canvheight=None, bg=None):
        if canvwidth is None and canvheight is None and bg is None:
            return (_WORLD_W, _WORLD_H)
        if bg is not None:
            self.bgcolor(bg)
        if canvwidth is not None or canvheight is not None:
            self.setup(canvwidth, canvheight)

    def window_width(self):
        return _WORLD_W

    def window_height(self):
        return _WORLD_H

    def colormode(self, cmode=None):
        global _colormode
        if cmode is None:
            return _colormode if _colormode == 1.0 else 255
        if cmode == 1.0:
            _colormode = 1.0
        elif cmode == 255:
            _colormode = 255
        else:
            raise TurtleGraphicsError("colormode must be 1.0 or 255")

    def tracer(self, n=None, delay=None):
        if n is None:
            return 1
        _emit({"c": "tracer", "on": bool(n)})

    def delay(self, delay=None):
        return 0 if delay is None else None

    def update(self):
        _flush()

    def turtles(self):
        return list(self._turtles)

    def clear(self):
        """Delete all drawings and all turtles' state, like turtle.clearscreen()."""
        for t in self._turtles:
            t._reset_state(emit=False)
        self._turtles = []
        self._bg = "white"
        _emit({"c": "clearscreen"})

    clearscreen = clear

    def reset(self):
        for t in self._turtles:
            t.reset()

    resetscreen = reset

    def mainloop(self):
        _flush()

    done = mainloop

    def exitonclick(self):
        _flush()

    def bye(self):
        _flush()

    def getshapes(self):
        return sorted(_SHAPES)

    # --- not available in the browser
    def _events(self, name):
        _unsupported(name, "Keyboard and mouse events need a desktop window; draw with code instead.")

    def listen(self, *a, **k):
        self._events("listen")

    def onkey(self, *a, **k):
        self._events("onkey")

    onkeyrelease = onkey

    def onkeypress(self, *a, **k):
        self._events("onkeypress")

    def onclick(self, *a, **k):
        self._events("onclick")

    onscreenclick = onclick

    def onrelease(self, *a, **k):
        self._events("onrelease")

    def ondrag(self, *a, **k):
        self._events("ondrag")

    def ontimer(self, *a, **k):
        _unsupported("ontimer", "Timers are not available; use a loop instead.")

    def textinput(self, *a, **k):
        _unsupported("textinput", "Put the text straight into your code instead.")

    def numinput(self, *a, **k):
        _unsupported("numinput", "Put the number straight into your code instead.")

    def bgpic(self, *a, **k):
        _unsupported("bgpic", "Use bgcolor() for the background.")

    def register_shape(self, *a, **k):
        _unsupported("register_shape", "Use one of: " + ", ".join(sorted(_SHAPES)) + ".")

    addshape = register_shape

    def getcanvas(self):
        _unsupported("getcanvas", "There is no Tk canvas in the browser.")


_screen = None


def Screen():
    """Return the one drawing screen (created on first use)."""
    global _screen
    if _screen is None:
        _screen = _Screen()
    return _screen


TurtleScreen = Screen

_SHAPES = {"arrow", "turtle", "circle", "square", "triangle", "classic", "blank"}
_SPEEDS = {"fastest": 0, "fast": 10, "normal": 6, "slow": 3, "slowest": 1}
_ids = 0


# ---------------------------------------------------------------- turtle
class Turtle:
    """A drawing turtle. Starts at (0, 0) facing east (right), pen down."""

    def __init__(self, shape="classic", undobuffersize=None, visible=True):
        global _ids
        _ids += 1
        self._id = _ids
        self._screen = Screen()
        self._screen._turtles.append(self)
        self._shape = shape if shape in _SHAPES else "classic"
        self._reset_state(emit=False)
        self._visible = bool(visible)
        self._emit_state()

    # --- internal helpers
    def _reset_state(self, emit=True):
        self._x = 0.0
        self._y = 0.0
        self._heading = 0.0
        self._down = True
        self._pencolor = "black"
        self._fillcolor = "black"
        self._pensize = 1
        self._speed = 3
        self._visible = True
        self._fill = None
        self._fill_id = 0
        if emit:
            self._emit_state()

    def _emit_state(self):
        _emit({
            "c": "turtle", "t": self._id, "x": _r(self._x), "y": _r(self._y), "h": _r(self._heading),
            "v": self._visible, "shape": self._shape, "pc": _css(self._pencolor), "fc": _css(self._fillcolor),
            "w": self._pensize, "s": self._speed,
        })

    def _goto(self, x, y):
        if self._down:
            _emit({"c": "line", "t": self._id, "x1": _r(self._x), "y1": _r(self._y), "x2": _r(x), "y2": _r(y),
                   "col": _css(self._pencolor), "w": self._pensize})
        else:
            _emit({"c": "move", "t": self._id, "x": _r(x), "y": _r(y)})
        self._x, self._y = float(x), float(y)
        if self._fill is not None:
            self._fill.append((_r(self._x), _r(self._y)))

    def _turn(self, angle):
        self._heading = (self._heading + angle) % 360.0
        _emit({"c": "head", "t": self._id, "h": _r(self._heading)})

    def _forward_raw(self, distance):
        rad = _math.radians(self._heading)
        self._goto(self._x + distance * _math.cos(rad), self._y + distance * _math.sin(rad))

    # --- movement
    def forward(self, distance):
        """Move forward by distance (in the direction the turtle faces)."""
        self._forward_raw(_num(distance, "distance"))

    fd = forward

    def backward(self, distance):
        """Move backward by distance (the heading does not change)."""
        self._forward_raw(-_num(distance, "distance"))

    back = backward
    bk = backward

    def left(self, angle):
        """Turn left (anticlockwise) by angle degrees."""
        self._turn(_num(angle, "angle"))

    lt = left

    def right(self, angle):
        """Turn right (clockwise) by angle degrees."""
        self._turn(-_num(angle, "angle"))

    rt = right

    def goto(self, x, y=None):
        """Move to the point (x, y). goto((x, y)) also works."""
        if y is None:
            if isinstance(x, (tuple, list)) and len(x) == 2:
                x, y = x
            else:
                raise TypeError("goto() needs two numbers, like goto(100, 50)")
        self._goto(_num(x, "x"), _num(y, "y"))

    setpos = goto
    setposition = goto

    def setx(self, x):
        self._goto(_num(x, "x"), self._y)

    def sety(self, y):
        self._goto(self._x, _num(y, "y"))

    def setheading(self, to_angle):
        """Face a direction: 0 = east, 90 = north, 180 = west, 270 = south."""
        self._heading = _num(to_angle, "to_angle") % 360.0
        _emit({"c": "head", "t": self._id, "h": _r(self._heading)})

    seth = setheading

    def home(self):
        """Go back to (0, 0) and face east."""
        self._goto(0.0, 0.0)
        self.setheading(0)

    def circle(self, radius, extent=None, steps=None):
        """Draw a circle (or an arc when extent < 360). Positive radius curves left."""
        radius = _num(radius, "radius")
        extent = 360.0 if extent is None else _num(extent, "extent")
        if steps is None:
            frac = abs(extent) / 360.0
            steps = 1 + int(min(11 + abs(radius) / 6.0, 59.0) * frac)
        else:
            steps = int(_num(steps, "steps"))
            if steps < 1:
                raise ValueError("steps must be at least 1")
        w = extent / steps
        w2 = 0.5 * w
        length = 2.0 * radius * _math.sin(_math.radians(w2))
        if radius < 0:
            length, w, w2 = -length, -w, -w2
        self._turn(w2)
        for _ in range(steps):
            self._forward_raw(length)
            self._turn(w)
        self._turn(-w2)

    # --- state
    def position(self):
        return Vec2D(self._x, self._y)

    pos = position

    def xcor(self):
        return self._x

    def ycor(self):
        return self._y

    def heading(self):
        return self._heading

    def towards(self, x, y=None):
        if y is None:
            x, y = x
        return _math.degrees(_math.atan2(y - self._y, x - self._x)) % 360.0

    def distance(self, x, y=None):
        if y is None:
            if isinstance(x, Turtle):
                x, y = x._x, x._y
            else:
                x, y = x
        return _math.hypot(x - self._x, y - self._y)

    # --- pen
    def penup(self):
        self._down = False

    pu = penup
    up = penup

    def pendown(self):
        self._down = True

    pd = pendown
    down = pendown

    def isdown(self):
        return self._down

    def pensize(self, width=None):
        """Set (or get) the line thickness."""
        if width is None:
            return self._pensize
        width = _num(width, "width")
        if width < 0:
            raise ValueError("pensize must be 0 or more")
        self._pensize = width
        self._emit_state()

    width = pensize

    def pencolor(self, *args):
        """Set (or get) the line colour: pencolor("red"), pencolor("#ff6600") or pencolor(1, 0.5, 0)."""
        if not args:
            return self._pencolor
        c = _colorargs(args)
        _css(c)
        self._pencolor = c
        self._emit_state()

    def fillcolor(self, *args):
        """Set (or get) the colour used by begin_fill() / end_fill()."""
        if not args:
            return self._fillcolor
        c = _colorargs(args)
        _css(c)
        self._fillcolor = c
        self._emit_state()

    def color(self, *args):
        """color() -> (pen, fill). color("red") sets both. color("red", "yellow") sets pen and fill."""
        if not args:
            return (self._pencolor, self._fillcolor)
        if len(args) == 2:
            p, f = args
            _css(p)
            _css(f)
            self._pencolor, self._fillcolor = p, f
        else:
            c = _colorargs(args)
            _css(c)
            self._pencolor = self._fillcolor = c
        self._emit_state()

    def speed(self, speed=None):
        """Animation speed: 1 (slowest) .. 10 (fast), or 0 (no animation)."""
        if speed is None:
            return self._speed
        if isinstance(speed, str):
            if speed not in _SPEEDS:
                raise TurtleGraphicsError(f"unknown speed {speed!r}: use one of {', '.join(_SPEEDS)}")
            speed = _SPEEDS[speed]
        speed = _num(speed, "speed")
        speed = int(round(speed)) if 0.5 < speed < 10.5 else 0
        self._speed = speed
        self._emit_state()

    # --- filling
    def filling(self):
        return self._fill is not None

    def begin_fill(self):
        """Start remembering the outline of a shape to fill."""
        self._fill_id += 1
        self._fill = [(_r(self._x), _r(self._y))]
        _emit({"c": "fillstart", "t": self._id, "id": self._fill_id})

    def end_fill(self):
        """Fill the shape drawn since begin_fill() with the fill colour."""
        if self._fill is None:
            return
        pts = self._fill
        self._fill = None
        if len(pts) > 2:
            _emit({"c": "fill", "t": self._id, "id": self._fill_id, "pts": pts, "col": _css(self._fillcolor)})
        else:
            _emit({"c": "fillcancel", "t": self._id, "id": self._fill_id})

    # --- marks
    def dot(self, size=None, *color):
        """Draw a round dot. dot(20, "red")."""
        if size is None:
            size = max(self._pensize + 4, 2 * self._pensize)
        elif isinstance(size, str) or isinstance(size, tuple):
            color = (size,) + color
            size = max(self._pensize + 4, 2 * self._pensize)
        size = _num(size, "size")
        col = _css(_colorargs(color)) if color else _css(self._pencolor)
        _emit({"c": "dot", "t": self._id, "x": _r(self._x), "y": _r(self._y), "size": size, "col": col})

    def write(self, arg, move=False, align="left", font=("Arial", 8, "normal")):
        """Write text at the turtle's position."""
        if align not in ("left", "center", "right"):
            raise ValueError('align must be "left", "center" or "right"')
        text = str(arg)[:500]
        try:
            name, size, style = (list(font) + ["Arial", 8, "normal"][len(font):])[:3]
        except TypeError:
            raise TypeError('font must be a tuple like ("Arial", 16, "bold")') from None
        _emit({"c": "text", "t": self._id, "x": _r(self._x), "y": _r(self._y), "text": text, "align": align,
               "font": [str(name)[:40], _num(size, "font size"), str(style)[:20]], "col": _css(self._pencolor)})
        if move:
            self._goto(self._x + len(text) * _num(size, "font size") * 0.75, self._y)

    def stamp(self):
        _emit({"c": "stamp", "t": self._id, "x": _r(self._x), "y": _r(self._y), "h": _r(self._heading),
               "shape": self._shape, "pc": _css(self._pencolor), "fc": _css(self._fillcolor)})
        return self._fill_id

    def clearstamp(self, *a):
        _unsupported("clearstamp")

    def clearstamps(self, *a):
        _unsupported("clearstamps")

    def undo(self):
        _unsupported("undo")

    # --- visibility
    def hideturtle(self):
        self._visible = False
        self._emit_state()

    ht = hideturtle

    def showturtle(self):
        self._visible = True
        self._emit_state()

    st = showturtle

    def isvisible(self):
        return self._visible

    def shape(self, name=None):
        """Set (or get) the turtle's shape: arrow, turtle, circle, square, triangle, classic."""
        if name is None:
            return self._shape
        if name not in _SHAPES:
            raise TurtleGraphicsError(f"There is no shape named {name!r}. Try one of: " + ", ".join(sorted(_SHAPES)))
        self._shape = name
        self._emit_state()

    def shapesize(self, *a, **k):
        _unsupported("shapesize")

    turtlesize = shapesize

    # --- clearing
    def clear(self):
        """Delete this turtle's drawings. The turtle does not move."""
        _emit({"c": "clear", "t": self._id})

    def reset(self):
        """Delete this turtle's drawings and send it home with default settings."""
        _emit({"c": "clear", "t": self._id})
        self._reset_state(emit=True)

    # --- misc
    def getscreen(self):
        return self._screen

    def getturtle(self):
        return self

    getpen = getturtle

    def onclick(self, *a, **k):
        _unsupported("onclick", "Mouse events need a desktop window.")

    onrelease = onclick
    ondrag = onclick

    def __repr__(self):
        return f"<turtle.Turtle {self._id}>"


Pen = Turtle
RawTurtle = Turtle
RawPen = Turtle

# ---------------------------------------------------------------- functional API
_pen = None


def _getpen():
    global _pen
    if _pen is None:
        _pen = Turtle()
    return _pen


def getturtle():
    return _getpen()


getpen = getturtle


def getscreen():
    return Screen()


_TURTLE_FUNCS = [
    "forward", "fd", "backward", "back", "bk", "left", "lt", "right", "rt", "goto", "setpos",
    "setposition", "setx", "sety", "setheading", "seth", "home", "circle", "position", "pos",
    "xcor", "ycor", "heading", "towards", "distance", "penup", "pu", "up", "pendown", "pd", "down",
    "isdown", "pensize", "width", "pencolor", "fillcolor", "color", "speed", "filling",
    "begin_fill", "end_fill", "dot", "write", "stamp", "clearstamp", "clearstamps", "undo",
    "hideturtle", "ht", "showturtle", "st", "isvisible", "shape", "shapesize", "turtlesize",
    "clear", "reset", "onrelease", "ondrag",
]
_SCREEN_FUNCS = [
    "bgcolor", "title", "setup", "screensize", "window_width", "window_height", "colormode",
    "tracer", "delay", "update", "turtles", "clearscreen", "resetscreen", "mainloop", "done",
    "exitonclick", "bye", "getshapes", "listen", "onkey", "onkeyrelease", "onkeypress",
    "onscreenclick", "ontimer", "textinput", "numinput", "bgpic", "register_shape", "addshape",
    "getcanvas",
]


def _make_turtle_func(name):
    def func(*args, **kwargs):
        return getattr(_getpen(), name)(*args, **kwargs)
    func.__name__ = name
    func.__doc__ = getattr(Turtle, name).__doc__
    return func


def _make_screen_func(name):
    def func(*args, **kwargs):
        return getattr(Screen(), name)(*args, **kwargs)
    func.__name__ = name
    func.__doc__ = getattr(_Screen, name).__doc__
    return func


for _name in _TURTLE_FUNCS:
    globals()[_name] = _make_turtle_func(_name)
for _name in _SCREEN_FUNCS:
    globals()[_name] = _make_screen_func(_name)
__all__ += _TURTLE_FUNCS + [n for n in _SCREEN_FUNCS if n not in __all__]
# turtle.onclick() at module level is the screen's click handler, as in desktop turtle.
onclick = _make_screen_func("onclick")
del _name


def _reset_module():
    """Called by Python Lab before every run: a fresh screen, no turtles, colour mode 1.0."""
    global _screen, _pen, _count, _colormode, _WORLD_W, _WORLD_H, _ids
    _queue.clear()
    _screen = None
    _pen = None
    _count = 0
    _ids = 0
    _colormode = 1.0
    _WORLD_W, _WORLD_H = 800, 600
    _emit({"c": "reset", "w": _WORLD_W, "h": _WORLD_H})


def _begin_cell(fresh):
    """
    Called by Python Lab before every notebook cell. fresh: start a new drawing;
    otherwise the cell adds to the drawing (and turtles) of the cells before it.
    Turtles made earlier keep working after a fresh start, so ids are never reused.
    """
    global _count, _ids
    if fresh:
        ids = _ids
        _reset_module()
        _ids = ids
    else:
        _queue.clear()
        _count = 1  # the value right after a reset, so _drawn() and the command limit count this cell only


_CELL_STATE = ("_screen", "_pen", "_colormode", "_WORLD_W", "_WORLD_H", "_ids")


def _get_state():
    return {name: globals()[name] for name in _CELL_STATE}


def _set_state(state):
    globals().update({name: state[name] for name in _CELL_STATE})
