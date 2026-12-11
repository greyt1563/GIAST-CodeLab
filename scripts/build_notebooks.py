"""Builds the six Young Innovators Python notebooks (Weeks 58-63) for Google Colab.

Run:  python3 scripts/build_notebooks.py
Output: public/notebooks/*.ipynb

Drawing library: ColabTurtlePlus 2.2.1 (MIT licence). The standard `turtle` module
needs a desktop window (Tk) and does not work in Colab; ColabTurtlePlus draws SVG
inside the notebook and follows the same turtle commands.
"""
from __future__ import annotations

import json
import os
import textwrap

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "public", "notebooks")
LIB_VERSION = "2.2.1"

INSTALL = f"""# STEP 1: run this cell first (press the ▶ button). It installs the turtle library for Colab.
!pip install --quiet ColabTurtlePlus=={LIB_VERSION}
import ColabTurtlePlus.Turtle as turtle
print("Ready! The turtle library is installed.")"""

SETUP = """turtle.clearscreen()        # a fresh drawing area (always first in a drawing cell)
turtle.setup(500, 400)      # the drawing area is 500 wide and 400 tall
t = turtle.Turtle()         # make a turtle called t
t.speed(13)                 # 13 = fastest. Try 5 to watch it draw slowly!"""


_ids = iter(range(1, 10_000))


def _id() -> str:
    return f"cell-{next(_ids):03d}"


def md(text: str) -> dict:
    return {"cell_type": "markdown", "id": _id(), "metadata": {}, "source": textwrap.dedent(text).strip("\n")}


def code(text: str, tags: list[str] | None = None) -> dict:
    meta = {"tags": tags} if tags else {}
    return {"cell_type": "code", "id": _id(), "metadata": meta, "execution_count": None, "outputs": [], "source": textwrap.dedent(text).strip("\n")}


def notebook(cells: list[dict]) -> dict:
    return {
        "cells": cells,
        "metadata": {
            "colab": {"provenance": []},
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
            "language_info": {"name": "python"},
        },
        "nbformat": 4,
        "nbformat_minor": 5,
    }


def header(week: int, title: str, goal: str, explain: str) -> list[dict]:
    return [
        md(f"""
        # Young Innovators · Week {week}: {title}
        **Giast CodeLab · Python in Google Colab**

        🎯 **Goal:** {goal}

        **How to use this notebook:** run each grey code cell in order with the ▶ button
        (or press Shift + Enter). Read the comments (lines starting with `#`). Try the
        Practice and Challenge cells yourself before you look at the Solution at the end.
        """),
        md(f"## 💡 Learn it\n{textwrap.dedent(explain).strip()}"),
        code(INSTALL),
    ]


NOTEBOOKS: dict[str, list[dict]] = {}

# ---------------------------------------------------------------- Week 58
NOTEBOOKS["yi-58-meet-python.ipynb"] = header(
    58,
    "Meet Python Through Pictures",
    "type your first real Python commands and see the turtle draw them.",
    """
    In Scratch you snapped **blocks** together. In Python you **type** commands.

    | Scratch block | Python |
    |---|---|
    | move (100) steps | `t.forward(100)` |
    | turn ↻ (90) degrees | `t.right(90)` |
    | turn ↺ (90) degrees | `t.left(90)` |
    | pen up / pen down | `t.penup()` / `t.pendown()` |

    The number in brackets is the **argument**. Python is picky: spelling and small letters matter.
    """,
) + [
    md("## 👀 Starter code\nRun this cell. It draws an L shape."),
    code(
        SETUP
        + """

# Draw an L shape
t.forward(100)   # go forward 100 steps
t.left(90)       # turn left 90 degrees
t.forward(50)    # go forward 50 steps"""
    ),
    md("### 🏁 Expected output\nAn L shape: a line going right, then a shorter line going up. The turtle arrow ends at the top."),
    md("## ✏️ Practice\nChange the numbers so the turtle draws a **square** (4 sides of 100, turning 90 each time). Some lines are done for you."),
    code(
        SETUP
        + """

t.forward(100)
t.left(90)
t.forward(100)
t.left(90)
# add the last two sides here:
"""
    ),
    md("## 🚀 Challenge\nWrite at least **12 lines** of turtle commands that draw the first letter of your name, or a zig-zag maze. Use `t.penup()` and `t.pendown()` to move without drawing."),
    code(
        SETUP
        + """

t.pencolor("purple")
t.width(4)
# your 12+ lines here
"""
    ),
    md("## 🐞 Debugging\nThis cell has a bug. Run it, read the error message, then fix the typo and run it again."),
    code(
        SETUP
        + """

t.forward(100)
t.forwrad(100)   # 🐞 something is wrong on this line""",
        tags=["raises-exception"],
    ),
    md("💬 **What the error means:** `'Turtle' object has no attribute 'forwrad'` means Python does not know a command called `forwrad`. Fix the spelling: `forward`."),
    md("## 🌟 Extension\nTry `t.shape('turtle')` and colours like `t.pencolor('#ff6600')`."),
    md("## ✅ Solution (try first!)"),
    code(
        SETUP
        + """

# Square
for side in range(4):
    t.forward(100)
    t.left(90)"""
    ),
]

# ---------------------------------------------------------------- Week 59
NOTEBOOKS["yi-59-shapes-and-angles.ipynb"] = header(
    59,
    "Turtle Shapes and Angles",
    "draw regular polygons with loops and fill them with colour.",
    """
    To draw a regular polygon the turtle turns by the **exterior angle**: `360 ÷ number of sides`.

    | Shape | Sides | Turn |
    |---|---|---|
    | Triangle | 3 | 120 |
    | Square | 4 | 90 |
    | Pentagon | 5 | 72 |
    | Hexagon | 6 | 60 |
    | Octagon | 8 | 45 |

    A `for` loop repeats the indented lines: `for i in range(4):` repeats 4 times, like Scratch’s *repeat* block.
    To fill: `t.fillcolor("cyan")`, `t.begin_fill()`, draw **all** the sides, then `t.end_fill()`.
    """,
) + [
    md("## 👀 Starter code: a filled square"),
    code(
        SETUP
        + """

t.fillcolor("cyan")    # choose the fill colour
t.begin_fill()         # start remembering the shape
for i in range(4):     # repeat 4 times...
    t.forward(100)     #   ...these indented lines
    t.right(90)
t.end_fill()           # after the loop: colour it in"""
    ),
    md("### 🏁 Expected output\nA cyan square with a black outline."),
    md("## ✏️ Practice\nChange `sides` to 3, 5, 6 and 8. The turn is worked out for you."),
    code(
        SETUP
        + """

sides = 6
t.fillcolor("orange")
t.begin_fill()
for i in range(sides):
    t.forward(80)
    t.right(360 / sides)
t.end_fill()"""
    ),
    md("## 🚀 Challenge: Geometric Shape Gallery\nDraw **4 different filled polygons** in different colours and border thicknesses (`t.width(5)`). Use `t.penup()`, `t.goto(x, y)` and `t.pendown()` to move between them."),
    code(
        SETUP
        + """

t.penup()
t.goto(-200, 50)
t.pendown()
# shape 1 here...
"""
    ),
    md("## 🐞 Debugging\nThe fill looks torn: only part of the square is coloured. Find the misplaced line, move it, and run again. (This cell runs without an error message: it is a **logic** bug, so look at the picture.)"),
    code(
        SETUP
        + """

t.fillcolor("cyan")
t.begin_fill()
for i in range(4):
    t.forward(100)
    t.end_fill()      # 🐞 is this in the right place?
    t.right(90)"""
    ),
    md("## 🌟 Extension\nCombine a square and a triangle to draw a house."),
    md("## ✅ Solution (try first!)"),
    code(
        SETUP
        + """

def polygon(sides, size, colour, x, y):
    t.penup(); t.goto(x, y); t.pendown()
    t.fillcolor(colour)
    t.begin_fill()
    for i in range(sides):
        t.forward(size)
        t.right(360 / sides)
    t.end_fill()

t.width(3)
polygon(3, 80, "gold", -220, 150)
polygon(4, 70, "skyblue", -40, 150)
polygon(5, 60, "pink", 120, 150)
polygon(8, 40, "lightgreen", -60, -40)"""
    ),
]

# ---------------------------------------------------------------- Week 60
NOTEBOOKS["yi-60-reusable-functions.ipynb"] = header(
    60,
    "Reusable Instructions",
    "write your own functions with def and call them again and again.",
    """
    A **function** is a named set of instructions, like making your own block in Scratch.

    ```python
    def draw_square():        # define it: def, a name, brackets, a colon
        for i in range(4):    # everything inside is indented 4 spaces
            t.forward(50)
            t.right(90)

    draw_square()             # call it: name + brackets
    ```
    Write it once, use it many times!
    """,
) + [
    md("## 👀 Starter code"),
    code(
        SETUP
        + """

def draw_square():
    for i in range(4):
        t.forward(50)
        t.right(90)

# call it three times in three places
for x in [-150, -25, 100]:
    t.penup()
    t.goto(x, 0)
    t.pendown()
    draw_square()"""
    ),
    md("### 🏁 Expected output\nThree equal squares in a row."),
    md("## ✏️ Practice: Function Factory\nFinish `draw_flower()` (6 circles, turning 60° each time) and call it at 4 places."),
    code(
        SETUP
        + """

def draw_flower():
    for i in range(6):
        t.circle(30)
        t.right(60)

t.penup(); t.goto(-120, 80); t.pendown()
draw_flower()
# call it at 3 more places:
"""
    ),
    md("## 🚀 Challenge: City skyline or starry night\nWrite **at least 2 functions** (for example `draw_building()` and `draw_star()`) and call each one at least twice."),
    code(
        SETUP
        + """

def draw_building():
    pass   # replace pass with your drawing code

def draw_star():
    pass

# call them here
"""
    ),
    md("## 🐞 Debugging\nPython says `IndentationError`. Fix the indentation, then run again."),
    code(
        """
def draw_square():
for i in range(4):
        t.forward(50)
        t.right(90)""",
        tags=["raises-exception"],
    ),
    md("💬 Everything that belongs **inside** a function must be indented under the `def` line."),
    md("## 🌟 Extension\nInside each function, lift the pen and jump to a start position so every shape begins cleanly."),
    md("## ✅ Solution (try first!)"),
    code(
        SETUP
        + """

def draw_building(x, height):
    t.penup(); t.goto(x, -150); t.pendown()
    t.fillcolor("slategray")
    t.begin_fill()
    for side in [60, height, 60, height]:
        t.forward(side)
        t.left(90)
    t.end_fill()

def draw_star(x, y):
    t.penup(); t.goto(x, y); t.pendown()
    t.fillcolor("gold")
    t.begin_fill()
    for i in range(5):
        t.forward(30)
        t.right(144)
    t.end_fill()

turtle.bgcolor("midnightblue")
for x, h in [(-220, 120), (-150, 200), (-80, 150), (-10, 250), (60, 100), (130, 180)]:
    draw_building(x, h)
for x, y in [(-200, 150), (-50, 170), (100, 140), (180, 180)]:
    draw_star(x, y)"""
    ),
]

# ---------------------------------------------------------------- Week 61
NOTEBOOKS["yi-61-parameters-and-spirals.ipynb"] = header(
    61,
    "Variables Through Visual Experiments",
    "use parameters to change size and shape, and grow spirals with a changing variable.",
    """
    A **parameter** is an input to a function: `def draw_star(size):`.
    When you call `draw_star(50)`, the **argument** 50 goes into `size`.

    A variable can change inside a loop. `for x in range(100): t.forward(x * 2)` draws a longer line each time: a spiral!
    Tiny changes to the turn (90° vs 91°) make the spiral twist.
    """,
) + [
    md("## 👀 Starter code: one function, many sizes"),
    code(
        SETUP
        + """

def draw_star(size):
    for i in range(5):
        t.forward(size)
        t.right(144)

draw_star(50)
t.penup(); t.goto(-150, -50); t.pendown()
draw_star(150)"""
    ),
    md("### 🏁 Expected output\nA small star and a big star, drawn by the same function."),
    md("## ✏️ Practice: Spiral Lab\nRun it. Then change `91` to `90`, `89` and `121`. What happens?"),
    code(
        SETUP
        + """

for x in range(100):
    t.forward(x * 2)
    t.right(91)"""
    ),
    md("## 🚀 Challenge: Mandala generator\nWrite a function with a `size` parameter that draws a shape, then repeat it in a circle. Call it with at least **3 different sizes**."),
    code(
        SETUP
        + """

def petal(size):
    t.circle(size, 60)
    t.left(120)
    t.circle(size, 60)
    t.left(120)

def mandala(size):
    for i in range(12):
        petal(size)
        t.right(30)

# call mandala with 3 sizes here
mandala(40)
"""
    ),
    md("## 🐞 Debugging\nPython says `TypeError: ... missing 1 required positional argument`. Fix the call."),
    code(
        SETUP
        + """

def draw(size):
    t.circle(size)

draw()   # 🐞""",
        tags=["raises-exception"],
    ),
    md("💬 `draw` needs a number for `size`. Try `draw(40)`."),
    md("## 🌟 Extension\nAdd a second parameter for colour: `def draw_shape(size, colour_name):`"),
    md("## ✅ Solution (try first!)"),
    code(
        SETUP
        + """

def petal(size, colour):
    t.pencolor(colour)
    t.circle(size, 60)
    t.left(120)
    t.circle(size, 60)
    t.left(120)

def mandala(size, colour):
    for i in range(12):
        petal(size, colour)
        t.right(30)

mandala(120, "purple")
mandala(80, "teal")
mandala(40, "orange")"""
    ),
]

# ---------------------------------------------------------------- Week 62
NOTEBOOKS["yi-62-python-mini-challenge.ipynb"] = header(
    62,
    "Python Mini Challenge",
    "reverse-engineer a drawing, trace code in your head, and fix three kinds of bugs.",
    """
    **Reverse engineering** means looking at a finished drawing and working out the code.
    If a pattern repeats → there is a **loop**. If a shape repeats at different sizes → a **function with a parameter**.

    **Three kinds of bugs:** syntax errors (typos, missing colons), indentation errors, and logic errors (it runs, but draws the wrong thing).
    """,
) + [
    md("## 🧠 Trace it first\nWhat will this print? Decide **before** you run it."),
    code(
        """
total = 0
for n in range(4):
    total = total + n
print(total)"""
    ),
    md("### 🏁 Expected output\n`6` (because 0 + 1 + 2 + 3 = 6)."),
    md("## 👀 Starter: the Hypnotic Tunnel\nMany squares, each a bit bigger and turned a bit. Run it!"),
    code(
        SETUP
        + """

def square(size):
    for i in range(4):
        t.forward(size)
        t.right(90)

for i in range(36):
    square(5 + i * 5)
    t.right(10)"""
    ),
    md("## 🚀 Choose your challenge\n1. ⭐ **Hypnotic Tunnel**: change colours as it grows (`t.pencolor(...)`).\n2. ⭐⭐ **Snowflake**: a `branch()` function repeated 6 times, turning 60°.\n3. ⭐⭐⭐ **Retro Arcade Logo**: your initials inside a filled polygon frame."),
    code(
        SETUP
        + """

# Snowflake starter
def branch():
    t.forward(60)
    t.backward(60)

for i in range(6):
    branch()
    t.right(60)
"""
    ),
    md("## 🐞 Debugging: bug relay\nThere are three broken scripts below. Run each, find the bug, fix it.\n\n**Bug 1 (syntax):**"),
    code(
        """
for i in range(4)
    print(i)""",
        tags=["raises-exception"],
    ),
    md("**Bug 2 (indentation):**"),
    code(
        """
def tri():
t.forward(50)""",
        tags=["raises-exception"],
    ),
    md("**Bug 3 (logic):** this should draw a triangle, but it does not close. No error message: look at the picture!"),
    code(
        SETUP
        + """

for i in range(3):
    t.forward(80)
    t.right(60)   # 🐞"""
    ),
    md("**Bonus bug:** this should be a square spiral with a slight twist, but it is a blob. Which number is wrong?"),
    code(
        SETUP
        + """

for x in range(100):
    t.forward(x * 2)
    t.right(9)   # 🐞"""
    ),
    md("## 🌟 Extension: code golf\nSolve your challenge in as few lines as possible while keeping it readable."),
    md("## ✅ Solutions (try first!)\nBug 1: add `:` after `range(4)`. Bug 2: indent `t.forward(50)`. Bug 3: turn 120. Bonus: turn 91."),
    code(
        SETUP
        + """

colours = ["red", "orange", "gold", "green", "blue", "purple"]
def square(size):
    for i in range(4):
        t.forward(size)
        t.right(90)

for i in range(36):
    t.pencolor(colours[i % 6])
    square(5 + i * 5)
    t.right(10)"""
    ),
]

# ---------------------------------------------------------------- Week 63
NOTEBOOKS["yi-63-creative-gallery.ipynb"] = header(
    63,
    "Creative Programming Gallery",
    "finish a commented Python artwork for the gallery and save it as an image.",
    """
    **Comments** start with `#`. Python ignores them; they explain your code to people (including future you).
    Good comments say **why**: `# 12 petals × 30° = 360°, a full circle`.

    Before the exhibition: add a header comment, comment each function, remove leftover test lines,
    and make sure the notebook runs from top to bottom without errors.
    """,
) + [
    md("## 👀 Starter: a commented artwork"),
    code(
        SETUP
        + """

# ------------------------------------------
# Title:   Galaxy Mandala
# Author:  (your first name)
# What it does: draws a mandala from one petal
#               function repeated around a circle.
# ------------------------------------------

turtle.bgcolor("black")

def petal(size, colour):
    # one petal = two arcs of 60 degrees
    t.pencolor(colour)
    t.circle(size, 60)
    t.left(120)
    t.circle(size, 60)
    t.left(120)

colours = ["violet", "cyan", "gold"]
# 12 petals × 30° = 360°, a full circle
for i in range(12):
    petal(100, colours[i % 3])
    t.right(30)"""
    ),
    md("### 🏁 Expected output\nA glowing 12-petal mandala on a black background."),
    md("## ✏️ Practice: peer code review\nSwap with a partner and check: header comment ✔ function comments ✔ neat indentation ✔ good names ✔ no leftover lines ✔ runs top to bottom ✔"),
    md("## 🚀 Challenge\nFinish **your own** gallery piece below. Add full comments and plan a 90-second walkthrough."),
    code(
        SETUP
        + """

# Title:
# Author:
# What it does:

"""
    ),
    md("## 🐞 Debugging: pre-exhibition clean-up\nThis cell has a leftover, unfinished line. Find it and delete it."),
    code(
        """
# Galaxy Mandala by Asha
def petal(size):
    t.circle(size, 60)
petal(""",
        tags=["raises-exception"],
    ),
    md("## 💾 Save your artwork as an image\nRun this after your drawing cell. Your browser downloads `my-art.svg` straight to your computer (look in your Downloads folder). If nothing downloads, check that your browser allows downloads from Colab."),
    code(
        """
turtle.saveSVG("my-art.svg")
print("Download started: my-art.svg")"""
    ),
    md("## 🌟 Extension\nPrint your SVG as a badge, or open it in a vector drawing program."),
]


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    for name, cells in NOTEBOOKS.items():
        nb = notebook(cells)
        # nbformat stores sources as strings; keep them as single strings for a clean diff.
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
            json.dump(nb, f, indent=1, ensure_ascii=False)
            f.write("\n")
    print(f"Wrote {len(NOTEBOOKS)} notebooks to {os.path.normpath(OUT)}")


if __name__ == "__main__":
    main()
