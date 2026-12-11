import type { AdvancedLessonContent } from '../../src/courses/types';
import { bug, fill, match, mc, order, q, quiz, sort } from '../helpers';
import { FILES_ADAPTATION, MODULES_ADAPTATION, py } from './shared';

/** Module 1 · Python & Problem Solving, Months 1–3 (Weeks 1–12). Source PDF pages 9–20. */
export const lessons: AdvancedLessonContent[] = [
  {
    week: 1,
    platform: 'python',
    activityLabel: 'Python Lab: format_receipt() with default, keyword, *items and **options',
    hook: 'Copy-pasting the same block of code five times is a sign you need a better function. Today you design one function that prints a receipt for 1 item or 20.',
    explain: [
      'A function signature (the def line) is a contract: it says what the function needs and what is optional. Good signatures make code easy to reuse.',
      'A default value, as in tax=0.0, makes a parameter optional. Keyword arguments, as in format_receipt(items, discount=5), let callers name what they are passing, in any order, after the positional ones.',
      '*args collects any number of extra positional values into a tuple; **kwargs collects extra named values into a dictionary. format_receipt(*items, **options) can therefore take 1 item or 20, plus options like currency="£".',
      'The mutable-default trap: def add(item, basket=[]) creates ONE list when Python reads the def line, and every call shares it. Use basket=None and create a new list inside the function instead.',
      'A docstring (the string on the first line inside the function) states what the function promises. help(format_receipt) prints it.',
    ],
    vocab: {
      Signature: 'The def line: the function name and its parameters.',
      'Default value': 'The value a parameter uses when the caller leaves it out.',
      'Keyword argument': 'An argument passed by name, e.g. tax=0.1.',
      '*args': 'Collects extra positional arguments into a tuple.',
      '**kwargs': 'Collects extra keyword arguments into a dictionary.',
      Docstring: 'A string at the top of a function that explains what it does.',
    },
    handsOn: {
      intro: 'Predict each call before you run anything. The function is def f(a, b=2, *rest, sep="-", **opts).',
      activity: mc('Predict the binding', 'Which value does each parameter receive?', [
        q('f(1) → what is b?', ['2', '1', 'None', 'An error'], 0, 'b was not passed, so it uses its default, 2.'),
        q('f(1, 5, 7, 9) → what is rest?', ['(7, 9)', '[7, 9]', '(5, 7, 9)', '9'], 0, '1 → a, 5 → b, and the extra positional values 7 and 9 are packed into the tuple rest.'),
        q('f(1, sep="+", colour="red") → what is opts?', ["{'colour': 'red'}", "{'sep': '+', 'colour': 'red'}", "('red',)", 'An error'], 0, 'sep is a named parameter, so only the unknown keyword colour goes into **opts.'),
        q('f(b=3, 1) → what happens?', ['SyntaxError: positional argument after keyword argument', 'a=1, b=3', 'a=3, b=1', 'b keeps its default'], 0, 'Positional arguments must come before keyword arguments in a call.'),
      ]),
    },
    environment: py(
      'adv-01-format-receipt.py',
      `# Week 1: Designing reusable functions
# format_receipt() prints an itemised bill. Items are (name, price) pairs.

def format_receipt(*items, tax=0.0, discount=0.0, **options):
    """Print a receipt for any number of (name, price) items.

    tax and discount are fractions (0.1 means 10%).
    Extra options: currency (default "$"), title (default "RECEIPT").
    Returns the final total as a float.
    """
    currency = options.get("currency", "$")
    title = options.get("title", "RECEIPT")
    print(title.center(30, "="))
    subtotal = 0.0
    for name, price in items:
        print(f"{name:<20}{currency}{price:>8.2f}")
        subtotal += price
    total = subtotal * (1 - discount) * (1 + tax)
    print("-" * 30)
    print(f"{'Total':<20}{currency}{total:>8.2f}")
    print()
    return round(total, 2)


format_receipt(("Notebook", 3.50))
format_receipt(("Pen", 1.20), ("Ruler", 0.80), ("Bag", 12.00), tax=0.1)
format_receipt(("Lunch", 6.00), discount=0.25, currency="£", title="CAFE")

# YOUR TURN
# 1. Print the subtotal, the discount and the tax as separate lines before the Total.
# 2. Write make_greeting(name, greeting="Hello", *extras, punctuation="!")
#    and 6 test calls with the expected result written as a comment, e.g.
#    print(make_greeting("Ana"))   # expected: Hello, Ana!
# 3. The function below has the mutable-default trap. Run it, explain the output, then fix it.

def add_to_basket(item, basket=[]):
    basket.append(item)
    return basket

print(add_to_basket("apple"))
print(add_to_basket("pear"))   # surprise!
`,
      `def format_receipt(*items, tax=0.0, discount=0.0, **options):
    """Print a receipt for any number of (name, price) items and return the total."""
    currency = options.get("currency", "$")
    title = options.get("title", "RECEIPT")
    print(title.center(30, "="))
    subtotal = 0.0
    for name, price in items:
        print(f"{name:<20}{currency}{price:>8.2f}")
        subtotal += price
    discount_amount = subtotal * discount
    taxed = (subtotal - discount_amount) * tax
    total = subtotal - discount_amount + taxed
    print("-" * 30)
    print(f"{'Subtotal':<20}{currency}{subtotal:>8.2f}")
    print(f"{'Discount':<20}{currency}{-discount_amount:>8.2f}")
    print(f"{'Tax':<20}{currency}{taxed:>8.2f}")
    print(f"{'Total':<20}{currency}{total:>8.2f}")
    print()
    return round(total, 2)


def make_greeting(name, greeting="Hello", *extras, punctuation="!"):
    """Return a greeting such as 'Hello, Ana!' with optional extra words."""
    text = f"{greeting}, {name}"
    if extras:
        text += " " + " ".join(extras)
    return text + punctuation


format_receipt(("Pen", 1.20), ("Ruler", 0.80), ("Bag", 12.00), tax=0.1)
format_receipt(("Lunch", 6.00), discount=0.25, currency="£", title="CAFE")

print(make_greeting("Ana"))                          # Hello, Ana!
print(make_greeting("Ben", "Hi"))                    # Hi, Ben!
print(make_greeting("Chen", "Welcome", "to", "class"))  # Welcome, Chen to class!
print(make_greeting("Dev", punctuation="?"))         # Hello, Dev?
print(make_greeting(greeting="Hey", name="Eli"))     # Hey, Eli!
print(make_greeting("Fay", "Good", "morning", punctuation="."))  # Good, Fay morning.


def add_to_basket(item, basket=None):
    if basket is None:
        basket = []          # a new list for every call
    basket.append(item)
    return basket

print(add_to_basket("apple"))   # ['apple']
print(add_to_basket("pear"))    # ['pear']
`,
      'Three receipts (one item, three items with tax, and a café bill in £ with 25% off), then the two basket lines: the second shows the mutable-default surprise until you fix it.',
    ),
    challenge: {
      criteria: [
        'make_greeting() uses a default, a keyword-only parameter and *extras.',
        'Six test calls, each with the expected output written as a comment, and all six match when run.',
        'The receipt prints subtotal, discount, tax and total on separate lines.',
        'The basket function no longer shares one list between calls, and you can explain why.',
      ],
    },
    debug: {
      intro: 'This function is meant to start a new list of scores for every student.',
      activity: bug(
        'The shared list',
        'Which line causes every student to share the same scores?',
        ['def new_scores(name, scores=[]):', '    scores.append(0)', '    return {"name": name, "scores": scores}'],
        0,
        ['def new_scores(name, scores=None): … then if scores is None: scores = []', 'def new_scores(name, scores=list):', 'def new_scores(name, *scores=[]):'],
        'A default list is created once, when Python reads the def line, so every call appends to the same list. Use None as the default and create a fresh list inside the function.',
        true,
      ),
    },
    check: quiz([
      q('Why is def log(msg, history=[]) risky?', ['The same list is shared by every call', 'Lists cannot be parameters', 'history must come first', 'It is a syntax error'], 0, 'Default values are evaluated once, so the list keeps growing across calls.'),
      q('What type is args inside def f(*args)?', ['tuple', 'list', 'dict', 'set'], 0, '*args always packs extra positional arguments into a tuple.'),
      q('What does this print?', ['10', '7', '3', 'An error'], 0, 'rate is passed by name, so total = 5 * 2 = 10.', ['def cost(qty, rate=1):', '    return qty * rate', 'print(cost(5, rate=2))']),
    ]),
  },
  {
    week: 2,
    platform: 'python',
    activityLabel: 'Python Lab: refactor a messy grade calculator into single-purpose functions',
    hook: 'A program can work and still be hard to change. Today you take a messy script and split it into small, named functions that can each be tested on their own.',
    explain: [
      'Scope is where a name can be seen. Variables made inside a function are local; they vanish when the function returns. Python looks names up in the order Local → Enclosing → Global → Built-in (LEGB).',
      'A function that returns a value is more useful than one that prints it: the caller can print it, store it, test it or use it in a calculation. Return several values at once as a tuple: return total, average.',
      'Single responsibility: one function does one job. calculate_average() calculates; show_report() prints. When something breaks you know where to look.',
      'PEP 8 is Python’s style guide: snake_case names, verbs for functions (calculate_total), nouns for data (scores), 4-space indents and lines under about 79 characters.',
    ],
    vocab: {
      Scope: 'The part of a program where a name exists.',
      'Local variable': 'A variable created inside a function; it disappears when the function ends.',
      'Global variable': 'A variable created at the top level of a file.',
      LEGB: 'Python’s lookup order: Local, Enclosing, Global, Built-in.',
      Refactor: 'Improve the structure of code without changing what it does.',
      'PEP 8': 'The official style guide for Python code.',
    },
    handsOn: {
      intro: 'Trace scope carefully before you answer.',
      activity: mc('Scope tracing', 'Predict the output.', [
        q('What is printed?', ['5', '10', 'An error', 'None'], 0, 'The x = 10 inside change() is a new local variable. The global x is still 5.', ['x = 5', 'def change():', '    x = 10', 'change()', 'print(x)']),
        q('What is printed?', ['(3, 1.5)', '3', '1.5', '[3, 1.5]'], 0, 'Returning two values with a comma returns a tuple.', ['def stats(nums):', '    return sum(nums), sum(nums) / len(nums)', 'print(stats([1, 2]))']),
        q('What is printed?', ['None', '8', 'An error', '4'], 0, 'double() prints 8 but returns nothing, so result is None — and the final print shows None.', ['def double(n):', '    print(n * 2)', 'result = double(4)', 'print(result)']),
      ]),
    },
    environment: py(
      'adv-02-grade-refactor.py',
      `# Week 2: Refactor this messy grade calculator.
# It works, but input, calculation and printing are all tangled together.

marks = {"Ana": [78, 91, 85], "Ben": [55, 62, 48], "Chen": [88, 94, 97]}

# --- OLD VERSION (do not change: we compare the outputs) ---
for n in marks:
    t = 0
    for m in marks[n]:
        t = t + m
    a = t / len(marks[n])
    if a >= 90:
        g = "A"
    elif a >= 75:
        g = "B"
    elif a >= 50:
        g = "C"
    else:
        g = "D"
    print(n + ": average " + str(round(a, 1)) + ", grade " + g)

print("---")

# --- NEW VERSION ---
def calculate_average(scores):
    """Return the mean of a list of numbers."""
    return sum(scores) / len(scores)

# YOUR TURN
# 1. Write letter_grade(average) that RETURNS "A", "B", "C" or "D" (it must not print).
# 2. Write show_report(name, average, grade) that does all the printing.
# 3. Write main() that loops over marks and uses the three functions.
# 4. Run both versions and check the outputs are identical.

for name, scores in marks.items():
    print(name, round(calculate_average(scores), 1))
`,
      `marks = {"Ana": [78, 91, 85], "Ben": [55, 62, 48], "Chen": [88, 94, 97]}


def calculate_average(scores):
    """Return the mean of a list of numbers."""
    return sum(scores) / len(scores)


def letter_grade(average):
    """Return the letter grade for an average mark."""
    if average >= 90:
        return "A"
    if average >= 75:
        return "B"
    if average >= 50:
        return "C"
    return "D"


def show_report(name, average, grade):
    """Print one line of the report."""
    print(f"{name}: average {round(average, 1)}, grade {grade}")


def main():
    for name, scores in marks.items():
        average = calculate_average(scores)
        show_report(name, average, letter_grade(average))


main()

# Quick checks: each function can now be tested on its own.
assert calculate_average([50, 100]) == 75
assert letter_grade(90) == "A" and letter_grade(49.9) == "D"
print("All checks passed.")
`,
      'The old version prints three lines like “Ana: average 84.7, grade B”. Your new version must print exactly the same three lines.',
    ),
    challenge: {
      criteria: [
        'At least four single-purpose functions, each with a docstring.',
        'Only one function prints; the others return values.',
        'Names follow PEP 8 (snake_case, verbs for functions).',
        'Old and new versions give identical output.',
      ],
    },
    debug: {
      intro: 'This counter is meant to count how many times add_point() is called.',
      activity: bug(
        'UnboundLocalError',
        'Which line raises “UnboundLocalError: cannot access local variable points”?',
        ['points = 0', 'def add_point():', '    points = points + 1', '    return points', 'add_point()'],
        2,
        ['Pass the value in and return it: def add_point(points): return points + 1', 'Change it to: points == points + 1', 'Move points = 0 under the return'],
        'Assigning to points inside the function makes Python treat it as local, so reading it first fails. Pass values in and return results instead of changing globals.',
        true,
      ),
    },
    check: quiz([
      q('Which function is easiest to test automatically?', ['One that returns a value', 'One that only prints', 'One that changes a global variable', 'One with no name'], 0, 'A returned value can be checked with assert; printed text cannot easily be checked.'),
      q('Which name follows PEP 8 for a function?', ['calculate_total', 'CalculateTotal', 'calc total', 'x1'], 0, 'Functions use lowercase snake_case and usually start with a verb.'),
      q('In LEGB, what does B stand for?', ['Built-in names like len and print', 'Boolean', 'Block', 'Bottom of the file'], 0, 'Built-in names are searched last.'),
    ]),
  },
  {
    week: 3,
    platform: 'python',
    activityLabel: 'Python Lab: password_tools module with generate_password(), check_strength() and the 62ⁿ estimate',
    adaptation: MODULES_ADAPTATION,
    hook: 'How long would it take a computer to guess an 8-character password? Today you build a reusable password module and use maths to find out.',
    explain: [
      'A module is just a .py file. import password_tools runs that file once and gives you its functions as password_tools.generate_password(). from password_tools import check_strength brings one name in directly; import random as rnd gives a module a shorter alias.',
      'Namespaces stop name clashes: math.sqrt and your own sqrt can both exist because one lives inside math.',
      'if __name__ == "__main__": protects demo code. It runs when you run the file directly, but not when another file imports it.',
      'The standard library is already installed: math, random, string, datetime and many more.',
      'Combinatorics: a password of length n using a–z, A–Z and 0–9 has 62 choices per character, so 62ⁿ possibilities. 62⁸ is about 218 trillion.',
    ],
    vocab: {
      Module: 'A .py file whose functions and variables can be imported.',
      import: 'Loads a module so its names can be used.',
      Alias: 'A shorter name given with as, e.g. import random as rnd.',
      Namespace: 'A container of names, such as everything inside math.',
      '__name__': 'Equals "__main__" only when the file is run directly.',
      'Standard library': 'The modules that come with Python.',
    },
    handsOn: {
      intro: 'Match each import line to what it gives you.',
      activity: match(
        'Import styles',
        'Match the line to its effect.',
        [
          ['import math', 'Use math.sqrt(16)'],
          ['from math import sqrt', 'Use sqrt(16) directly'],
          ['import random as rnd', 'Use rnd.randint(1, 6)'],
          ['from string import ascii_letters, digits', 'Use the two strings of characters directly'],
          ['if __name__ == "__main__":', 'Code that runs only when the file is run, not imported'],
        ],
        'Line',
        'Effect',
      ),
    },
    environment: py(
      'adv-03-password-utility.py',
      `# Week 3: Modules and imports.
# CodeLab has one editor, so we first WRITE the module file, then import it,
# exactly as Python would import password_tools.py sitting next to main.py.
import importlib
import sys
from pathlib import Path

Path("password_tools.py").write_text('''
"""password_tools: generate and rate passwords."""
import random
import string

ALPHABET = string.ascii_letters + string.digits   # 62 characters


def generate_password(length=12):
    """Return a random password of the given length."""
    return "".join(random.choice(ALPHABET) for _ in range(length))


def combinations(length, alphabet_size=62):
    """How many different passwords exist: alphabet_size ** length."""
    return alphabet_size ** length


def check_strength(password):
    """Return a score from 0 to 4."""
    score = 0
    if len(password) >= 8:
        score += 1
    if any(c.isdigit() for c in password):
        score += 1
    if any(c.isupper() for c in password) and any(c.islower() for c in password):
        score += 1
    # YOUR TURN: add 1 point for a symbol from string.punctuation
    return score


if __name__ == "__main__":
    print("Demo:", generate_password(8))   # only when run directly
''')
importlib.invalidate_caches()
sys.modules.pop("password_tools", None)   # make sure we load the newest version

# ---------------- main program ----------------
import password_tools as pt

for length in (4, 8, 12):
    pw = pt.generate_password(length)
    print(f"{pw:<14} strength {pt.check_strength(pw)}/4  combinations {pt.combinations(length):,}")

# Guessing at 1 billion tries per second:
seconds = pt.combinations(8) / 1_000_000_000
print(f"8 characters: about {seconds / 86400:.1f} days to try them all")

# YOUR TURN
# 1. Add the symbol rule to check_strength() (score out of 4).
# 2. Print how long 6, 10 and 14 characters would take, in years.
# 3. Explain why "Demo:" is never printed by this program.
`,
      `import importlib
import sys
from pathlib import Path

Path("password_tools.py").write_text('''
import random
import string

ALPHABET = string.ascii_letters + string.digits


def generate_password(length=12):
    return "".join(random.choice(ALPHABET) for _ in range(length))


def combinations(length, alphabet_size=62):
    return alphabet_size ** length


def check_strength(password):
    score = 0
    if len(password) >= 8:
        score += 1
    if any(c.isdigit() for c in password):
        score += 1
    if any(c.isupper() for c in password) and any(c.islower() for c in password):
        score += 1
    if any(c in string.punctuation for c in password):
        score += 1
    return score


if __name__ == "__main__":
    print("Demo:", generate_password(8))
''')
importlib.invalidate_caches()
sys.modules.pop("password_tools", None)

import password_tools as pt

for pw in ("cat", "sunshine99", "Sunshine99", "Sun$hine99"):
    print(f"{pw:<12} strength {pt.check_strength(pw)}/4")

SECONDS_PER_YEAR = 60 * 60 * 24 * 365
for length in (6, 10, 14):
    years = pt.combinations(length) / 1_000_000_000 / SECONDS_PER_YEAR
    print(f"{length} characters: {years:,.4f} years at a billion guesses per second")

# "Demo:" is not printed because __name__ is "password_tools" when the file is imported.
`,
      'Three random passwords of length 4, 8 and 12 with their strength and number of combinations, then “8 characters: about 2.5 days to try them all”.',
    ),
    challenge: {
      criteria: [
        'A geometry_tools module with area, perimeter and distance between two points (Pythagoras).',
        'A main program imports it and solves 3 geometry tasks.',
        'The module has a __main__ guard with its own demo.',
        'You can explain what happens when two modules define the same name.',
      ],
    },
    debug: {
      intro: 'This program imports its own helper module but crashes.',
      activity: bug(
        'Import mix-up',
        'Which line causes NameError: name generate_password is not defined?',
        ['import password_tools', 'pw = generate_password(10)', 'print(pw)'],
        1,
        ['pw = password_tools.generate_password(10)', 'import generate_password', 'pw = password_tools(10)'],
        'import password_tools only creates the name password_tools. Use password_tools.generate_password(), or write from password_tools import generate_password.',
        true,
      ),
    },
    check: quiz([
      q('About how many 4-character passwords exist using 62 characters?', ['62⁴ ≈ 14.8 million', '62 × 4 = 248', '4⁶² ', '62 + 4'], 0, 'Each of the 4 positions has 62 choices: 62 × 62 × 62 × 62.'),
      q('When does code under if __name__ == "__main__": run?', ['When the file is run directly', 'Every time it is imported', 'Never', 'Only in VS Code'], 0, 'On import, __name__ is the module’s name, not "__main__".'),
      q('Why split code into modules?', ['To reuse and share tested code and keep files focused', 'Python requires one function per file', 'To make the program slower', 'To hide errors'], 0),
    ]),
  },
  {
    week: 4,
    platform: 'python',
    activityLabel: 'Python Lab project: modular CLI calculator with memory, history and error handling',
    adaptation: MODULES_ADAPTATION,
    hook: 'Your first project of the Advanced Program: a calculator that remembers, keeps a history and never crashes, built from modules like real software.',
    explain: [
      'Projects follow a workflow: Goal → Plan → Build → Test & Debug → Improve → Present.',
      'Plan the module layout first: operations (pure maths functions), history (storing past results) and main (reading commands and printing).',
      'A command loop reads a command, parses it into parts, runs the right function and repeats. CodeLab runs a list of sample commands so you can test many at once; on a computer the same loop would use input().',
      'Clear error messages turn crashes into help: “Cannot divide by zero” is better than a traceback.',
    ],
    vocab: {
      'Command loop': 'A loop that reads a command, runs it and asks again.',
      Parse: 'Split input text into meaningful parts, e.g. "add 4 5" → ["add", 4, 5].',
      Memory: 'A stored value the user can recall later (like M+ on a calculator).',
      History: 'A list of previous calculations.',
    },
    handsOn: {
      intro: 'Put the project workflow in order.',
      activity: order('Project workflow', 'Arrange the stages of a GIAST project session.', ['Goal', 'Plan', 'Build', 'Test & Debug', 'Improve', 'Present']),
    },
    environment: py(
      'adv-04-cli-calculator.py',
      `# Week 4 project: Advanced CLI Calculator (modular design)
# Module layout (on a computer these are three files):
#   operations.py: maths functions      history.py: history list      main.py: command loop

# ----- operations -----
def add(a, b):
    """Return a + b."""
    return a + b

def subtract(a, b):
    return a - b

def multiply(a, b):
    return a * b

def divide(a, b):
    if b == 0:
        raise ValueError("Cannot divide by zero")
    return a / b

OPERATIONS = {"add": add, "sub": subtract, "mul": multiply, "div": divide}

# ----- history -----
history = []

def remember(line, result):
    history.append(f"{line} = {result}")

# ----- main -----
memory = 0.0

def run(line):
    """Run one command such as 'add 4 5' and print the result."""
    global memory
    parts = line.split()
    if not parts:
        print("Please type a command. Try 'help'.")
        return
    cmd = parts[0].lower()
    if cmd == "help":
        print("Commands: add, sub, mul, div <a> <b> | history | mr (memory recall)")
        return
    if cmd == "history":
        for item in history:
            print("  ", item)
        return
    if cmd == "mr":
        print("Memory:", memory)
        return
    if cmd not in OPERATIONS or len(parts) != 3:
        print(f"Unknown command: {line!r}. Try 'help'.")
        return
    try:
        a, b = float(parts[1]), float(parts[2])
        result = OPERATIONS[cmd](a, b)
    except ValueError as err:
        print("Error:", err)
        return
    memory = result
    remember(line, result)
    print(result)


# Sample session (on a computer: while True: run(input("> ")))
for command in ["help", "add 4 5", "div 10 4", "div 1 0", "mul two 3", "", "history", "mr"]:
    print(">", command)
    run(command)

# YOUR TURN (Improve stage)
# 1. Add a "pow" command (a ** b) and show it in the help text.
# 2. Add "pct a b" that returns a% of b.
# 3. Write 5 sample inputs with their expected outputs and check them.
`,
      `def add(a, b):
    return a + b

def subtract(a, b):
    return a - b

def multiply(a, b):
    return a * b

def divide(a, b):
    if b == 0:
        raise ValueError("Cannot divide by zero")
    return a / b

def power(a, b):
    return a ** b

def percent(a, b):
    return a / 100 * b

OPERATIONS = {"add": add, "sub": subtract, "mul": multiply, "div": divide, "pow": power, "pct": percent}
history = []
memory = 0.0

def run(line):
    global memory
    parts = line.split()
    if not parts:
        print("Please type a command. Try 'help'.")
        return
    cmd = parts[0].lower()
    if cmd == "help":
        print("Commands: " + ", ".join(OPERATIONS) + " <a> <b> | history | mr")
        return
    if cmd == "history":
        for item in history:
            print("  ", item)
        return
    if cmd == "mr":
        print("Memory:", memory)
        return
    if cmd not in OPERATIONS or len(parts) != 3:
        print(f"Unknown command: {line!r}. Try 'help'.")
        return
    try:
        a, b = float(parts[1]), float(parts[2])
        result = OPERATIONS[cmd](a, b)
    except (ValueError, OverflowError) as err:
        print("Error:", err)
        return
    memory = result
    history.append(f"{line} = {result}")
    print(result)

tests = {"add 4 5": 9.0, "pow 2 10": 1024.0, "pct 15 200": 30.0, "sub 1 3": -2.0, "div 9 3": 3.0}
for command, expected in tests.items():
    print(">", command)
    run(command)
    assert memory == expected, command
run("help")
run("history")
print("All 5 tests passed.")
`,
      'The help text, 9.0, 2.5, “Error: Cannot divide by zero”, an “Unknown command” message for “mul two 3”, a polite message for empty input, the history list and the memory value.',
    ),
    challenge: {
      criteria: [
        'Operation functions have docstrings and live apart from the command loop.',
        'Divide by zero, empty input and text instead of numbers give friendly messages.',
        'History and memory commands work.',
        'One new command (power or percentage) appears in the help menu.',
        'You can demonstrate 3 commands and explain how the modules connect.',
      ],
    },
    debug: {
      intro: 'A tester typed “add 4” and the calculator crashed.',
      activity: bug(
        'Missing check',
        'Which line should check the number of parts before converting?',
        ['parts = line.split()', 'cmd = parts[0]', 'a, b = float(parts[1]), float(parts[2])', 'print(OPERATIONS[cmd](a, b))'],
        2,
        ['Check len(parts) == 3 first and print a help message if not', 'Use int() instead of float()', 'Remove the split() call'],
        '“add 4” has only two parts, so parts[2] raises IndexError. Validate the shape of the input before using it.',
        true,
      ),
    },
    check: quiz([
      q('Why keep divide() separate from the code that prints?', ['It can be reused and tested on its own', 'Python requires it', 'It runs faster', 'It hides errors'], 0),
      q('Which test is an edge case for a calculator?', ['div 1 0', 'add 2 2', 'mul 3 3', 'sub 5 1'], 0, 'Division by zero is at the edge of what the operation allows.'),
      q('What does OPERATIONS[cmd](a, b) do?', ['Looks up a function in a dictionary and calls it', 'Creates a new list', 'Imports a module', 'Prints the dictionary'], 0, 'Functions are values in Python, so a dictionary can map names to functions.'),
    ]),
  },
  {
    week: 5,
    platform: 'python',
    activityLabel: 'Python Lab: Playlist Manager with slicing, pop()/insert() and an undo copy',
    hook: 'Ever pressed undo and it did not work? Today you build a playlist manager whose undo really works, by understanding when Python copies a list and when it does not.',
    explain: [
      'Slicing list[start:stop:step] makes a new list: songs[:3] is the first three, songs[-3:] the last three, songs[::-1] reversed. The stop index is not included.',
      'Lists are mutable (they can change); tuples are immutable. Use a tuple for fixed records like (title, artist).',
      'b = a does NOT copy a list: both names point at the same list (aliasing). Copy with a.copy(), list(a) or a[:]. For lists inside lists, copy.deepcopy() copies the inner lists too.',
      'Unpacking: title, artist = song. Swapping: a, b = b, a.',
      'Nested lists make grids: grid[row][col].',
    ],
    vocab: {
      Slice: 'Part of a sequence, written [start:stop:step].',
      Mutable: 'Can be changed after it is created (lists).',
      Immutable: 'Cannot be changed after it is created (tuples, strings).',
      Alias: 'A second name for the same object.',
      'Shallow copy': 'A new outer list that still shares inner objects.',
      'Deep copy': 'A copy of the list and everything inside it.',
    },
    handsOn: {
      intro: 'Predict each slice of nums = [10, 20, 30, 40, 50, 60].',
      activity: mc('Slicing predictions', 'Pick the result.', [
        q('nums[1:4]', ['[20, 30, 40]', '[20, 30, 40, 50]', '[10, 20, 30, 40]', '[30, 40]'], 0, 'Start at index 1, stop before index 4.'),
        q('nums[-2:]', ['[50, 60]', '[60]', '[40, 50, 60]', '[10, 20]'], 0, 'Negative indexes count from the end.'),
        q('nums[::2]', ['[10, 30, 50]', '[20, 40, 60]', '[10, 20]', '[60, 40, 20]'], 0, 'A step of 2 takes every second item.'),
        q('nums[::-1][0]', ['60', '10', '50', 'An error'], 0, 'The reversed list starts with 60.'),
        q('After b = nums; b.append(70), what is len(nums)?', ['7', '6', '1', 'An error'], 0, 'b and nums are the same list, so nums changed too.'),
      ]),
    },
    environment: py(
      'adv-05-playlist-manager.py',
      `# Week 5: Playlist Manager with undo
import random

playlist = [("Ocean Drive", "Nova"), ("Paper Planes", "Kite"), ("Blue Hour", "Mira"),
            ("Neon Lights", "Pulse"), ("Slow Rain", "Ivy"), ("Lift Off", "Orbit")]
undo_copy = None


def show():
    for number, (title, artist) in enumerate(playlist, start=1):
        print(f"{number}. {title} – {artist}")
    print()


def save_for_undo():
    global undo_copy
    undo_copy = playlist.copy()      # a NEW list, not an alias


def move_song(old_pos, new_pos):
    save_for_undo()
    song = playlist.pop(old_pos - 1)
    playlist.insert(new_pos - 1, song)


def undo():
    global playlist
    if undo_copy is not None:
        playlist = undo_copy.copy()


show()
move_song(6, 1)            # move "Lift Off" to the top
show()
undo()
show()
print("First 3:", [title for title, _ in playlist[:3]])
print("Last 3:", [title for title, _ in playlist[-3:]])

# YOUR TURN
# 1. Write shuffle_songs() that saves for undo, then random.shuffle(playlist).
#    Test that undo() really restores the old order (compare the lists with ==).
# 2. Change save_for_undo to use  undo_copy = playlist  (no copy). What breaks? Why?
# 3. matrix_tools: store [[1, 2, 3], [4, 5, 6], [7, 8, 9]], print it neatly
#    and print the sum of each row and each column.
`,
      `import random

playlist = [("Ocean Drive", "Nova"), ("Paper Planes", "Kite"), ("Blue Hour", "Mira"),
            ("Neon Lights", "Pulse"), ("Slow Rain", "Ivy"), ("Lift Off", "Orbit")]
undo_copy = None

def save_for_undo():
    global undo_copy
    undo_copy = playlist.copy()

def shuffle_songs():
    save_for_undo()
    random.shuffle(playlist)

def undo():
    global playlist
    if undo_copy is not None:
        playlist = undo_copy.copy()

before = playlist.copy()
shuffle_songs()
print("Shuffled:", [t for t, _ in playlist])
undo()
print("Undo restored the order:", playlist == before)

grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
for row in grid:
    print(" ".join(f"{n:3}" for n in row))
print("Row sums:", [sum(row) for row in grid])
print("Column sums:", [sum(row[c] for row in grid) for c in range(len(grid[0]))])
`,
      'The playlist three times: original, with “Lift Off” moved to number 1, and restored by undo. Then the first 3 and last 3 titles.',
    ),
    challenge: {
      criteria: [
        'matrix_tools stores a 3×3 grid as nested lists and prints it in neat columns.',
        'It returns (not just prints) the sum of each row and each column.',
        'Shuffle can be undone, proven with ==.',
        'You can explain the difference between b = a and b = a.copy().',
      ],
    },
    debug: {
      intro: 'The undo button never works: after shuffling, the “old order” is shuffled too.',
      activity: bug(
        'Alias, not copy',
        'Which line is the bug?',
        ['def shuffle_songs():', '    backup = playlist', '    random.shuffle(playlist)', '    return backup'],
        1,
        ['backup = playlist.copy()', 'backup == playlist', 'backup = playlist[0]'],
        'backup = playlist makes a second name for the same list, so shuffling changes both. A copy keeps the old order.',
        true,
      ),
    },
    check: quiz([
      q('Which is the best choice for a fixed (latitude, longitude) pair?', ['A tuple', 'A list', 'A set', 'A string'], 0, 'Fixed records that should not change are a good fit for tuples.'),
      q('What does this print?', ['[1, 2, 3, 4]', '[1, 2, 3]', '[4]', 'An error'], 0, 'a and b are the same list.', ['a = [1, 2, 3]', 'b = a', 'b.append(4)', 'print(a)']),
      q('Which line swaps x and y in Python?', ['x, y = y, x', 'x = y; y = x', 'swap(x, y)', 'x == y'], 0),
    ]),
  },
  {
    week: 6,
    platform: 'python',
    activityLabel: 'Python Lab: Student Record CLI with a list of dictionaries and set logic',
    hook: 'Schools, shops and games all store records. Today you model students as dictionaries and use sets to find what is unique, shared or missing.',
    explain: [
      'A dictionary maps keys to values: {"name": "Ana", "class": "8B", "marks": [78, 91]}. Read safely with d.get("key", default); loop with d.items().',
      'A list of dictionaries is a tiny database table: each dictionary is a row, each key is a column.',
      'A set holds unique values. a | b (union), a & b (intersection) and a - b (difference) answer questions like “which hobbies do both friends share?”.',
      'Checking x in a_set is almost instant even for millions of items, because sets use hashing. x in a_list checks items one by one.',
      'Choose the structure for the job: list for order, dict for lookup by key, set for uniqueness and membership.',
    ],
    vocab: {
      Key: 'The label used to look up a value in a dictionary.',
      Record: 'All the data about one thing, e.g. one student.',
      Union: 'Everything in either set (a | b).',
      Intersection: 'Only what is in both sets (a & b).',
      Difference: 'What is in a but not in b (a - b).',
      Hashing: 'Turning a value into a number to find it instantly.',
    },
    handsOn: {
      intro: 'Which structure fits each job best?',
      activity: sort('Choose the structure', 'Sort each scenario.', ['List', 'Dictionary', 'Set'], [
        ['The finishing order of a race', 0, 'Order matters.'],
        ['Look up a phone number by name', 1, 'Lookup by key.'],
        ['All the different countries visitors came from', 2, 'Only unique values matter.'],
        ['A queue of print jobs', 0],
        ['Translate English words to French', 1],
        ['Check quickly if a username is already taken', 2, 'Fast membership test.'],
      ]),
    },
    environment: py(
      'adv-06-student-records.py',
      `# Week 6: Student Record CLI
students = [
    {"name": "Ana", "class": "8B", "marks": [78, 91, 85]},
    {"name": "Ben", "class": "8A", "marks": [55, 62, 48]},
    {"name": "Chen", "class": "8B", "marks": [88, 94, 97]},
    {"name": "Dara", "class": "8C", "marks": [70, 66, 81]},
    {"name": "Eli", "class": "8A", "marks": [92, 85, 90]},
]


def find_student(name):
    """Return the record with this name (any capitalisation), or None."""
    for record in students:
        if record["name"].lower() == name.lower():
            return record
    return None


def show_table():
    print(f"{'Name':<8}{'Class':<7}{'Marks':<16}Average")
    for s in students:
        avg = sum(s["marks"]) / len(s["marks"])
        print(f"{s['name']:<8}{s['class']:<7}{str(s['marks']):<16}{avg:.1f}")
    print()


show_table()
print("Search 'chen':", find_student("chen"))
print("Search 'zara':", find_student("zara"))

classes = {s["class"] for s in students}      # a set: duplicates disappear
print("Unique classes:", sorted(classes))

ana = {"chess", "football", "coding", "music"}
ben = {"football", "drawing", "coding"}
print("Both like:", ana & ben)
print("Only Ana:", ana - ben)

# YOUR TURN
# 1. Write update_marks(name, new_marks) and delete_record(name). Print a message if not found.
# 2. Count how many students are in each class using a dictionary.
# 3. Contacts book: a dict of dicts {"Ana": {"phone": "555-0101", "email": ...}}.
#    Use a set to report any phone number used twice.
`,
      `students = [
    {"name": "Ana", "class": "8B", "marks": [78, 91, 85]},
    {"name": "Ben", "class": "8A", "marks": [55, 62, 48]},
    {"name": "Chen", "class": "8B", "marks": [88, 94, 97]},
]

def find_student(name):
    for record in students:
        if record["name"].lower() == name.lower():
            return record
    return None

def update_marks(name, new_marks):
    record = find_student(name)
    if record is None:
        print(f"No student called {name}.")
        return False
    record["marks"] = new_marks
    return True

def delete_record(name):
    record = find_student(name)
    if record is None:
        print(f"No student called {name}.")
        return False
    students.remove(record)
    return True

update_marks("Ben", [60, 65, 70])
delete_record("Zara")
delete_record("Chen")
print(students)

counts = {}
for s in students:
    counts[s["class"]] = counts.get(s["class"], 0) + 1
print("Per class:", counts)

contacts = {
    "Ana": {"phone": "555-0101", "email": "ana@example.com"},
    "Ben": {"phone": "555-0102", "email": "ben@example.com"},
    "Cat": {"phone": "555-0101", "email": "cat@example.com"},
}
seen, duplicates = set(), set()
for person in contacts.values():
    if person["phone"] in seen:
        duplicates.add(person["phone"])
    seen.add(person["phone"])
print("Duplicate phone numbers:", duplicates)
`,
      'A table of 5 students with averages, the record found for “chen”, None for “zara”, the unique classes [8A, 8B, 8C], and the shared and unique hobbies.',
    ),
    challenge: {
      criteria: [
        'Contacts are stored in nested dictionaries.',
        'Search by name works with any capitalisation.',
        'A set-based check reports duplicate phone numbers.',
        'Update and delete give a clear message when the name is not found.',
      ],
    },
    debug: {
      intro: 'This search crashes with KeyError when a record has no email.',
      activity: bug(
        'KeyError',
        'Which line should use .get() instead?',
        ['for c in contacts:', '    if c["email"].endswith("@school.org"):', '        print(c["name"])'],
        1,
        ['if c.get("email", "").endswith("@school.org"):', 'if c["email"] == None:', 'if "email" == c:'],
        'Square brackets raise KeyError for a missing key; .get() returns a default instead.',
        true,
      ),
    },
    check: quiz([
      q('What does {1, 2, 3} & {2, 3, 4} give?', ['{2, 3}', '{1, 2, 3, 4}', '{1}', '{4}'], 0),
      q('Why is "x in big_set" faster than "x in big_list"?', ['Sets find items by hashing instead of checking one by one', 'Sets are sorted', 'Lists cannot hold numbers', 'It is not faster'], 0),
      q('What does len({"a", "b", "a"}) return?', ['2', '3', '1', 'An error'], 0, 'Sets keep only unique values.'),
    ]),
  },
  {
    week: 7,
    platform: 'python',
    activityLabel: 'Python Lab: Class Report Generator with comprehensions, sorted(key=) and aggregation',
    hook: 'Data analysis is mostly three moves: filter, sort and summarise. Today you do all three in a few readable lines.',
    explain: [
      'A list comprehension builds a list in one line: [s["total"] for s in students if s["total"] > 200] means “the total of every student whose total is over 200”. Dict and set comprehensions use {…}.',
      'sorted(data, key=..., reverse=True) returns a new sorted list. key= is a function that says what to sort by, often a lambda: key=lambda s: s["total"].',
      'A lambda is a tiny, unnamed function: lambda x: x * 2.',
      'Aggregation means combining many values into one: sum, min, max, len, averages and percentages.',
      'Grouping with a dictionary: totals[subject] = totals.get(subject, 0) + mark.',
    ],
    vocab: {
      Comprehension: 'A compact expression that builds a list, dict or set from a loop.',
      Filter: 'Keep only the items that pass a condition.',
      'key=': 'A function that tells sorted() what to compare.',
      lambda: 'A small anonymous function written in one line.',
      Aggregate: 'Combine many values into one summary number.',
    },
    handsOn: {
      intro: 'The loop below keeps the numbers over 50. Pick the one-line comprehension that does exactly the same.',
      activity: fill(
        'Loop → comprehension',
        'Choose the line that fills the gap.',
        ['nums = [12, 75, 40, 90, 51]', 'high = []', 'for n in nums:', '    if n > 50:', '        high.append(n)', '# the same in one line:', null],
        ['high = [n for n in nums if n > 50]'],
        ['high = [n > 50 for n in nums]', 'high = [n for n in nums] if n > 50', 'high = {n: n > 50 for n in nums}'],
        true,
      ),
    },
    environment: py(
      'adv-07-class-report.py',
      `# Week 7: Class Report Generator
students = [
    {"name": "Ana",  "maths": 78, "science": 91, "english": 85},
    {"name": "Ben",  "maths": 55, "science": 62, "english": 48},
    {"name": "Chen", "maths": 88, "science": 94, "english": 97},
    {"name": "Dara", "maths": 70, "science": 66, "english": 81},
    {"name": "Eli",  "maths": 92, "science": 85, "english": 90},
    {"name": "Fay",  "maths": 61, "science": 74, "english": 69},
]
SUBJECTS = ["maths", "science", "english"]

# 1. Add total and percentage with a comprehension
report = [
    {**s, "total": sum(s[sub] for sub in SUBJECTS)} for s in students
]
for r in report:
    r["percent"] = round(r["total"] / (100 * len(SUBJECTS)) * 100, 1)

# 2. Rank: sort by total, highest first
ranked = sorted(report, key=lambda r: r["total"], reverse=True)
for rank, r in enumerate(ranked, start=1):
    print(f"{rank}. {r['name']:<5} {r['total']:>3}  {r['percent']}%")

# 3. Top 3
print("Top 3:", [r["name"] for r in ranked[:3]])

# 4. Below the class average
class_avg = sum(r["total"] for r in report) / len(report)
print(f"Class average total: {class_avg:.1f}")
print("Below average:", [r["name"] for r in report if r["total"] < class_avg])

# YOUR TURN
# 1. Print the average for each subject using a dict comprehension.
# 2. What percentage of students scored over 75% overall?
# 3. sales_summary: 15 transactions as dicts {"product": ..., "amount": ...}.
#    Print total sales, best product (highest total), average sale and the sales above average.
`,
      `students = [
    {"name": "Ana",  "maths": 78, "science": 91, "english": 85},
    {"name": "Ben",  "maths": 55, "science": 62, "english": 48},
    {"name": "Chen", "maths": 88, "science": 94, "english": 97},
    {"name": "Dara", "maths": 70, "science": 66, "english": 81},
    {"name": "Eli",  "maths": 92, "science": 85, "english": 90},
    {"name": "Fay",  "maths": 61, "science": 74, "english": 69},
]
SUBJECTS = ["maths", "science", "english"]
subject_avg = {sub: round(sum(s[sub] for s in students) / len(students), 1) for sub in SUBJECTS}
print("Subject averages:", subject_avg)
percents = [sum(s[sub] for sub in SUBJECTS) / 3 for s in students]
over = len([p for p in percents if p > 75])
print(f"{over / len(students) * 100:.0f}% of students scored over 75%")

sales = [
    {"product": p, "amount": a}
    for p, a in [("pens", 12), ("books", 40), ("bags", 55), ("pens", 8), ("books", 22),
                 ("caps", 15), ("bags", 60), ("pens", 10), ("caps", 18), ("books", 35),
                 ("bags", 48), ("pens", 9), ("caps", 20), ("books", 30), ("bags", 52)]
]
total = sum(s["amount"] for s in sales)
by_product = {}
for s in sales:
    by_product[s["product"]] = by_product.get(s["product"], 0) + s["amount"]
best = max(by_product, key=by_product.get)
average = total / len(sales)
print("Total sales:", total)
print("Best product:", best, by_product[best])
print(f"Average sale: {average:.2f}")
print("Above average:", [s["amount"] for s in sales if s["amount"] > average])
`,
      'A ranked list from 1. Chen (279) down to 6. Ben (165), the top 3 names, the class average total and the students below it.',
    ),
    challenge: {
      criteria: [
        'sales_summary has 15 transactions.',
        'It prints total sales, best product, average sale and the above-average transactions.',
        'At least two comprehensions and one sorted(..., key=...) are used.',
        'Results are checked by hand for at least one number.',
      ],
    },
    debug: {
      intro: 'The ranking prints the lowest score first.',
      activity: bug(
        'Wrong order',
        'Which line needs fixing so the highest total is ranked 1?',
        ['ranked = sorted(report, key=lambda r: r["total"])', 'for rank, r in enumerate(ranked, start=1):', '    print(rank, r["name"])'],
        0,
        ['ranked = sorted(report, key=lambda r: r["total"], reverse=True)', 'ranked = report.sort()', 'ranked = sorted(report, key=r["total"])'],
        'sorted() goes from smallest to largest unless reverse=True.',
        true,
      ),
    },
    check: quiz([
      q('What does [x * x for x in range(4) if x % 2 == 0] give?', ['[0, 4]', '[0, 1, 4, 9]', '[4]', '[1, 9]'], 0, 'Only 0 and 2 are even: 0² = 0, 2² = 4.'),
      q('sorted(words, key=len) sorts by…', ['word length', 'alphabet', 'the first letter only', 'nothing: it is an error'], 0),
      q('What is the difference between sorted(a) and a.sort()?', ['sorted() returns a new list; a.sort() changes a in place', 'They are identical', 'a.sort() returns a new list', 'sorted() only works on numbers'], 0),
    ]),
  },
  {
    week: 8,
    platform: 'python',
    activityLabel: 'Python Lab project: Text Analyzer (word frequency, unique words, stop words)',
    hook: 'Which word does an author use most? How long is their average word? Today you build a Text Analyzer that answers these questions for any paragraph.',
    explain: [
      'Plan the statistics first: word count, unique words, top words, longest word, average word length and sentence count.',
      'Clean the text before counting: lowercase it so “The” and “the” match, and strip punctuation so “end.” and “end” match.',
      'A dictionary counts frequencies; a set gives the unique words; sorted(counts.items(), key=…) finds the top words.',
      'Test with tricky input: empty text, one word, and text full of punctuation.',
    ],
    vocab: {
      Frequency: 'How many times something appears.',
      Token: 'One word (or piece) after splitting text.',
      'Stop word': 'A very common word such as “the” or “and”, often ignored.',
      Normalise: 'Make text consistent, e.g. all lowercase.',
    },
    handsOn: {
      intro: 'Order the text-processing pipeline.',
      activity: order('Analyzer pipeline', 'Put the steps in the order the program runs them.', [
        'Read the paragraph',
        'Lowercase the text',
        'Remove punctuation',
        'Split into words',
        'Count each word in a dictionary',
        'Sort by count and print the top 5',
      ]),
    },
    environment: py(
      'adv-08-text-analyzer.py',
      `# Week 8 project: Text Analyzer
import string

TEXT = """The quick brown fox jumps over the lazy dog. The dog sleeps.
A fox is quick, and the fox is clever! Is the dog lazy, or just tired?"""


def clean_text(text):
    """Lowercase and remove punctuation."""
    text = text.lower()
    return "".join(ch for ch in text if ch not in string.punctuation)


def split_words(text):
    return clean_text(text).split()


def count_words(words):
    counts = {}
    for w in words:
        counts[w] = counts.get(w, 0) + 1
    return counts


def analyse(text):
    words = split_words(text)
    if not words:
        print("No words to analyse.")
        return
    counts = count_words(words)
    top = sorted(counts.items(), key=lambda pair: pair[1], reverse=True)[:5]
    print("Words:", len(words))
    print("Unique words:", len(set(words)))
    print("Top 5:", top)
    print("Longest word:", max(words, key=len))
    print(f"Average word length: {sum(len(w) for w in words) / len(words):.2f}")


analyse(TEXT)
analyse("")          # edge case: empty text

# YOUR TURN
# 1. Add a STOP_WORDS set ({"the", "a", "is", "and", "or"}) and ignore them in the top 5.
# 2. Count sentences (they end with . ! or ?).
# 3. Test: "Hello" (one word) and "!!! ... ???" (only punctuation).
`,
      `import string

STOP_WORDS = {"the", "a", "is", "and", "or", "just", "over"}
TEXT = """The quick brown fox jumps over the lazy dog. The dog sleeps.
A fox is quick, and the fox is clever! Is the dog lazy, or just tired?"""

def clean_text(text):
    return "".join(ch for ch in text.lower() if ch not in string.punctuation)

def split_words(text):
    return clean_text(text).split()

def count_sentences(text):
    return sum(text.count(mark) for mark in ".!?")

def analyse(text):
    words = split_words(text)
    if not words:
        print("No words to analyse.")
        return
    counts = {}
    for w in words:
        if w not in STOP_WORDS:
            counts[w] = counts.get(w, 0) + 1
    top = sorted(counts.items(), key=lambda p: (-p[1], p[0]))[:5]
    print("Words:", len(words), "| Unique:", len(set(words)), "| Sentences:", count_sentences(text))
    print("Top 5 (no stop words):", top)
    print("Longest:", max(words, key=len), f"| Average length: {sum(map(len, words)) / len(words):.2f}")

analyse(TEXT)
analyse("Hello")
analyse("!!! ... ???")
`,
      'Words: 28, Unique words: 16, a top-5 list led by (\'the\', 5), the longest word and the average word length; then “No words to analyse.” for the empty text.',
    ),
    challenge: {
      criteria: [
        '“The” and “the” are counted as the same word.',
        'Stop words are ignored in the top-words list.',
        'Empty text, one word and punctuation-only text do not crash.',
        'One count is checked by hand against a short paragraph.',
        'You analyse a classmate’s paragraph and explain the results.',
      ],
    },
    debug: {
      intro: '“Fox” and “fox.” are being counted as two different words.',
      activity: bug(
        'Cleaning step missing',
        'Which line should call clean_text()?',
        ['def split_words(text):', '    return text.split()', 'counts = count_words(split_words(TEXT))'],
        1,
        ['    return clean_text(text).split()', '    return text.split(".")', '    return text.lower()'],
        'Without cleaning, capital letters and punctuation make the same word look different.',
        true,
      ),
    },
    check: quiz([
      q('Which structure is best for counting word frequencies?', ['A dictionary word → count', 'A tuple', 'A set', 'A string'], 0),
      q('What does len(set(words)) tell you?', ['The number of unique words', 'The number of letters', 'The total number of words', 'The longest word'], 0),
      q('Why ignore stop words in a “top words” list?', ['Very common words hide the interesting ones', 'They cannot be counted', 'Python cannot store them', 'They are spelled wrong'], 0),
    ]),
  },
  {
    week: 9,
    platform: 'python',
    activityLabel: 'Python Lab: File Organizer with pathlib, a safe preview mode and shutil',
    adaptation: FILES_ADAPTATION,
    hook: 'A messy Downloads folder is a perfect job for a program. Today you build a File Organizer that previews every move before it makes it.',
    explain: [
      'open() modes: "r" reads, "w" writes (and erases what was there!), "a" appends to the end.',
      'with open("notes.txt", "a") as f: closes the file automatically, even if an error happens.',
      'Read with f.read() (everything), f.readline() (one line), or loop: for line in f.',
      'pathlib.Path makes paths easy: Path("photos") / "cat.png", path.suffix (".png"), path.exists(), folder.iterdir().',
      'Relative paths start from the current folder; absolute paths start from the root. Always save text as UTF-8.',
      'Safety first: a preview (or “dry run”) prints what WOULD happen before anything is moved.',
    ],
    vocab: {
      'File mode': 'How a file is opened: read, write or append.',
      'with statement': 'Opens a resource and closes it automatically.',
      Path: 'A pathlib object representing a file or folder location.',
      Extension: 'The end of a file name that shows its type, e.g. .pdf.',
      'Dry run': 'Running a program in a mode that only reports what it would do.',
      'UTF-8': 'The standard way to store text characters as bytes.',
    },
    handsOn: {
      intro: 'What happens to notes.txt (which already contains 3 lines)?',
      activity: mc('File modes', 'Choose the result.', [
        q('open("notes.txt", "w") then write one line', ['The file now has only that 1 line', 'It has 4 lines', 'An error', 'Nothing changes'], 0, '"w" empties the file first.'),
        q('open("notes.txt", "a") then write one line', ['It has 4 lines', 'Only 1 line', 'An error', 'The first line is replaced'], 0, '"a" adds to the end.'),
        q('open("missing.txt", "r")', ['FileNotFoundError', 'An empty file is created', 'It returns None', 'It reads notes.txt'], 0),
        q('Path("docs") / "report.pdf" gives…', ['the path docs/report.pdf', 'a division error', 'the text "docs report.pdf"', 'a new folder'], 0),
      ]),
    },
    environment: py(
      'adv-09-file-organizer.py',
      `# Week 9: File Organizer (with a safe preview mode)
import shutil
from pathlib import Path

# Make a test folder full of mixed files (Python Lab's temporary file system).
test = Path("downloads_test")
if test.exists():
    shutil.rmtree(test)
test.mkdir()
for name in ["holiday.jpg", "essay.docx", "notes.txt", "song.mp3", "chart.png", "todo.txt", "README"]:
    (test / name).write_text("sample", encoding="utf-8")


def plan_moves(folder):
    """Return a list of (file, target_folder) pairs. Nothing is moved."""
    moves = []
    for item in sorted(folder.iterdir()):
        if item.is_file():
            ext = item.suffix.lower().lstrip(".") or "no_extension"
            moves.append((item, folder / ext))
    return moves


def organise(folder, preview=True):
    for file, target in plan_moves(folder):
        if preview:
            print(f"[preview] {file.name} -> {target.name}/")
        else:
            target.mkdir(exist_ok=True)
            shutil.move(str(file), str(target / file.name))
            print(f"moved {file.name} -> {target.name}/")


organise(test, preview=True)
print("--- real run ---")
organise(test, preview=False)
print("Folders now:", sorted(p.name for p in test.iterdir()))

# YOUR TURN
# 1. Group extensions: {"images": {"jpg", "png"}, "documents": {"docx", "txt"}, "audio": {"mp3"}}
#    and move files into these category folders instead.
# 2. Journal: write add_entry(text) that APPENDS "2026-01-15: text" lines to journal.txt
#    and search(word) that prints every entry containing that word.
`,
      `import shutil
from datetime import date
from pathlib import Path

CATEGORIES = {"images": {"jpg", "png"}, "documents": {"docx", "txt"}, "audio": {"mp3"}}

test = Path("downloads_test")
if test.exists():
    shutil.rmtree(test)
test.mkdir()
for name in ["holiday.jpg", "essay.docx", "notes.txt", "song.mp3", "chart.png", "README"]:
    (test / name).write_text("sample", encoding="utf-8")

def category_for(path):
    ext = path.suffix.lower().lstrip(".")
    for category, exts in CATEGORIES.items():
        if ext in exts:
            return category
    return "other"

for file in sorted(p for p in test.iterdir() if p.is_file()):
    target = test / category_for(file)
    target.mkdir(exist_ok=True)
    shutil.move(str(file), str(target / file.name))
for folder in sorted(test.iterdir()):
    print(folder.name, sorted(p.name for p in folder.iterdir()))

JOURNAL = Path("journal.txt")
JOURNAL.write_text("", encoding="utf-8")

def add_entry(text, day=None):
    day = day or date.today().isoformat()
    with open(JOURNAL, "a", encoding="utf-8") as f:
        f.write(f"{day}: {text}\\n")

def search(word):
    with open(JOURNAL, encoding="utf-8") as f:
        for line in f:
            if word.lower() in line.lower():
                print(line.rstrip())

add_entry("Started the file organizer", "2026-01-15")
add_entry("Fixed the README bug", "2026-01-16")
add_entry("Organizer now uses categories", "2026-01-17")
search("organizer")
`,
      'Seven “[preview] … -> …/” lines, then seven “moved” lines, then the folders: docx, jpg, mp3, no_extension, png, txt.',
    ),
    challenge: {
      criteria: [
        'The journal appends dated entries instead of overwriting them.',
        'search(word) prints only the matching entries.',
        'Files are opened with with … and encoding="utf-8".',
        'The organizer has a preview mode that moves nothing.',
      ],
    },
    debug: {
      intro: 'Every time the journal program runs, yesterday’s entries disappear.',
      activity: bug(
        'Lost entries',
        'Which line is wrong?',
        ['def add_entry(text):', '    with open("journal.txt", "w") as f:', '        f.write(text + "\\n")'],
        1,
        ['    with open("journal.txt", "a") as f:', '    with open("journal.txt", "r") as f:', '    open("journal.txt")'],
        'Mode "w" empties the file every time. Mode "a" appends to the end.',
        true,
      ),
    },
    check: quiz([
      q('Why use with open(...) as f?', ['The file is closed automatically, even after an error', 'It makes files bigger', 'It is required for reading only', 'It deletes the file afterwards'], 0),
      q('Path("photo.JPG").suffix.lower() is…', ['".jpg"', '"photo"', '"JPG"', '"jpg."'], 0),
      q('Why run a file organizer in preview mode first?', ['To check what would move before anything changes', 'It is faster', 'Python requires it', 'To delete files safely'], 0),
    ]),
  },
  {
    week: 10,
    platform: 'python',
    activityLabel: 'Python Lab: Expense Loader (expenses.csv → category totals → summary.json)',
    adaptation: FILES_ADAPTATION,
    hook: 'Spreadsheets save CSV; websites and apps send JSON. Today you move data between both and turn a list of expenses into a summary.',
    explain: [
      'CSV is a table in plain text: a header row, then one row per record, values separated by commas.',
      'csv.DictReader turns each row into a dictionary using the header as keys. csv.DictWriter writes dictionaries back as rows.',
      'Everything read from a CSV is text: convert with float() or int() before doing maths.',
      'JSON stores objects {…}, arrays […], strings, numbers, true/false and null. json.dump(data, f, indent=2) saves readable JSON; json.load(f) reads it back into Python dicts and lists.',
      'Choose CSV for flat tables (spreadsheets) and JSON for nested data (apps and APIs).',
    ],
    vocab: {
      CSV: 'Comma-separated values: a plain-text table.',
      Delimiter: 'The character that separates values, usually a comma.',
      DictReader: 'Reads CSV rows as dictionaries.',
      JSON: 'JavaScript Object Notation: a text format for nested data.',
      Serialise: 'Turn data in memory into text you can save or send.',
    },
    handsOn: {
      intro: 'CSV or JSON?',
      activity: sort('Pick the format', 'Which format fits each job better?', ['CSV', 'JSON'], [
        ['A spreadsheet of 500 sales, one per row', 0],
        ['An app’s settings with nested options', 1],
        ['A weather API response with a list of hourly forecasts inside', 1],
        ['Exam marks exported from a school system', 0],
        ['A quiz where each question has a list of choices', 1],
      ]),
    },
    environment: py(
      'adv-10-expense-loader.py',
      `# Week 10: Expense Loader
import csv
import json
from pathlib import Path

# Create a sample expenses.csv (in your own project this file would already exist).
Path("expenses.csv").write_text("""date,category,amount
2026-01-03,food,12.50
2026-01-04,transport,3.20
2026-01-05,food,8.75
2026-01-07,books,15.00
2026-01-09,transport,3.20
2026-01-12,food,10.25
2026-01-15,fun,20.00
""", encoding="utf-8")

totals = {}
with open("expenses.csv", newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        amount = float(row["amount"])           # text -> number
        totals[row["category"]] = totals.get(row["category"], 0) + amount

grand_total = sum(totals.values())
summary = {
    "total": round(grand_total, 2),
    "categories": {
        cat: {"total": round(t, 2), "percent": round(t / grand_total * 100, 1)}
        for cat, t in sorted(totals.items())
    },
}

with open("summary.json", "w", encoding="utf-8") as f:
    json.dump(summary, f, indent=2)

print(Path("summary.json").read_text(encoding="utf-8"))

# YOUR TURN: movie_library
# 1. Store 5 movies in movies.json as a list of {"title", "year", "rating"}.
# 2. Load it, add a new movie, and save it again.
# 3. Export movies rated above 4 to top_movies.csv with csv.DictWriter, then print that file.
`,
      `import csv
import json
from pathlib import Path

movies = [
    {"title": "Space Garden", "year": 2019, "rating": 4.5},
    {"title": "The Long Code", "year": 2021, "rating": 3.8},
    {"title": "Robot Summer", "year": 2018, "rating": 4.2},
    {"title": "Quiet Ocean", "year": 2022, "rating": 3.5},
    {"title": "Pixel Quest", "year": 2020, "rating": 4.8},
]
with open("movies.json", "w", encoding="utf-8") as f:
    json.dump(movies, f, indent=2)

with open("movies.json", encoding="utf-8") as f:
    library = json.load(f)
library.append({"title": "Night Train", "year": 2023, "rating": 4.1})
with open("movies.json", "w", encoding="utf-8") as f:
    json.dump(library, f, indent=2)

top = [m for m in library if m["rating"] > 4]
with open("top_movies.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["title", "year", "rating"])
    writer.writeheader()
    writer.writerows(top)
print(Path("top_movies.csv").read_text(encoding="utf-8"))
`,
      'summary.json printed with "total": 72.9 and, for each category (books, food, fun, transport), its total and percentage of all spending.',
    ),
    challenge: {
      criteria: [
        'movies.json is created, loaded, extended and saved again.',
        'top_movies.csv contains only movies rated above 4, with a header row.',
        'Numbers are converted from text before any maths.',
        'You can explain one difference between the CSV and JSON versions.',
      ],
    },
    debug: {
      intro: 'The category totals come out as "12.508.7510.25" instead of numbers.',
      activity: bug(
        'Text, not numbers',
        'Which line needs a type conversion?',
        ['for row in csv.DictReader(f):', '    amount = row["amount"]', '    totals[row["category"]] = totals.get(row["category"], "") + amount'],
        1,
        ['    amount = float(row["amount"])', '    amount = str(row["amount"])', '    amount = row["amount"] * 1'],
        'CSV values are always strings, so + joins them. Convert with float() first (and start the total at 0).',
        true,
      ),
    },
    check: quiz([
      q('What type is row["amount"] from csv.DictReader?', ['str', 'float', 'int', 'dict'], 0),
      q('What does indent=2 do in json.dump?', ['Makes the JSON file readable with line breaks and spaces', 'Saves only 2 items', 'Rounds numbers to 2 places', 'Compresses the file'], 0),
      q('Which JSON value means “nothing” (Python None)?', ['null', 'none', 'empty', '0'], 0),
    ]),
  },
  {
    week: 11,
    platform: 'python',
    activityLabel: 'Python Lab: crash-proof Quiz Engine (JSON questions, validated input(), try/except)',
    adaptation: FILES_ADAPTATION,
    hook: 'Users type “seven” when you asked for a number and delete files you needed. Today you build a quiz that survives all of it.',
    explain: [
      'Common exceptions: ValueError (int("seven")), FileNotFoundError, KeyError (missing dictionary key), ZeroDivisionError.',
      'try: … except ValueError: … catches one specific error. else: runs if nothing went wrong; finally: always runs.',
      'Catch specific exceptions, never everything: a bare except: also hides real bugs.',
      'A validation loop asks again until the input is valid. raise ValueError("…") lets your own functions signal a problem.',
      'Read a traceback from the bottom: the last line names the error, the lines above show the file and line number.',
    ],
    vocab: {
      Exception: 'An error that happens while the program runs.',
      Traceback: 'Python’s report of where an error happened.',
      'try / except': 'Run code and handle a specific error if it happens.',
      finally: 'A block that always runs, error or not.',
      raise: 'Signal an error on purpose.',
      Validation: 'Checking input before using it.',
    },
    handsOn: {
      intro: 'Which exception does each line raise?',
      activity: match(
        'Name the exception',
        'Match each line to the error it raises.',
        [
          ['int("seven")', 'ValueError'],
          ['open("missing.json")', 'FileNotFoundError'],
          ['{"a": 1}["b"]', 'KeyError'],
          ['10 / 0', 'ZeroDivisionError'],
          ['[1, 2, 3][5]', 'IndexError'],
        ],
        'Code',
        'Exception',
      ),
    },
    environment: py(
      'adv-11-quiz-engine.py',
      `# Week 11: a Quiz Engine that never crashes
import json
from pathlib import Path

Path("quiz.json").write_text(json.dumps([
    {"q": "Which keyword starts a function?", "choices": ["func", "def", "fn"], "answer": 2},
    {"q": "What does len([1, 2, 3]) return?", "choices": ["2", "3", "6"], "answer": 2},
    {"q": "Which type is 3.5?", "choices": ["int", "str", "float"], "answer": 3},
]), encoding="utf-8")


def load_questions(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"Could not find {path}. Using one backup question.")
        return [{"q": "2 + 2 = ?", "choices": ["3", "4", "5"], "answer": 2}]
    except json.JSONDecodeError:
        print(f"{path} is not valid JSON.")
        return []


def get_choice(prompt, n):
    """Ask until the user types a whole number from 1 to n."""
    while True:
        text = input(prompt).strip()
        try:
            number = int(text)
        except ValueError:
            print(f"  '{text}' is not a number. Type 1 to {n}.")
            continue
        if 1 <= number <= n:
            return number
        print(f"  Please choose between 1 and {n}.")


questions = load_questions("quiz.json")
score = 0
for item in questions:
    print(item["q"])
    for i, choice in enumerate(item["choices"], start=1):
        print(f"  {i}. {choice}")
    if get_choice("Your answer: ", len(item["choices"])) == item["answer"]:
        score += 1
print(f"Score: {score}/{len(questions)}")

load_questions("missing.json")      # never crashes

# YOUR TURN
# 1. Print the percentage, but avoid ZeroDivisionError when there are no questions.
# 2. Save the high score to highscore.txt; if that file holds garbage, start from 0.
# 3. Write get_positive_int(prompt) that raises ValueError for numbers below 1.
`,
      `import json
from pathlib import Path

Path("quiz.json").write_text(json.dumps([
    {"q": "Which keyword starts a function?", "choices": ["func", "def", "fn"], "answer": 2},
    {"q": "Which type is 3.5?", "choices": ["int", "str", "float"], "answer": 3},
]), encoding="utf-8")
Path("highscore.txt").write_text("not a number", encoding="utf-8")

def load_questions(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError) as err:
        print("Could not load questions:", type(err).__name__)
        return []

def get_choice(prompt, n):
    while True:
        try:
            number = int(input(prompt))
        except ValueError:
            print("  Not a number.")
            continue
        if 1 <= number <= n:
            return number
        print(f"  Choose 1 to {n}.")

def percentage(score, total):
    return 0.0 if total == 0 else score / total * 100

def read_high_score(path="highscore.txt"):
    try:
        return int(Path(path).read_text(encoding="utf-8").strip())
    except (FileNotFoundError, ValueError):
        return 0

questions = load_questions("quiz.json")
score = 0
for item in questions:
    print(item["q"], item["choices"])
    if get_choice("Your answer: ", len(item["choices"])) == item["answer"]:
        score += 1
print(f"Score: {score}/{len(questions)} = {percentage(score, len(questions)):.0f}%")
print("Empty quiz:", percentage(0, 0))
best = max(score, read_high_score())
Path("highscore.txt").write_text(str(best), encoding="utf-8")
print("High score saved:", best)
`,
      'Each question with numbered choices. Typing “seven” or “9” gives a friendly message and asks again. At the end: “Score: 3/3”, then “Could not find missing.json. Using one backup question.”',
      { sampleInputs: ['seven', '9', '2', '2', '3'] },
    ),
    challenge: {
      criteria: [
        'Invalid marks (text, negative, over 100) are rejected with a clear message.',
        'Duplicate names are refused.',
        'A missing data file starts an empty record list instead of crashing.',
        'Only specific exceptions are caught (no bare except:).',
      ],
    },
    debug: {
      intro: 'This program hides every mistake, including a typo in a variable name.',
      activity: bug(
        'Catching too much',
        'Which line is the problem?',
        ['try:', '    total = int(entry) + bonus_point', 'except:', '    print("Please type a number")'],
        2,
        ['except ValueError:', 'except Exception as e: pass', 'finally:'],
        'A bare except also catches NameError from the misspelled bonus_point, so the real bug is hidden. Catch only the error you expect.',
        true,
      ),
    },
    check: quiz([
      q('When does the else: block of a try statement run?', ['Only if no exception happened', 'Only if an exception happened', 'Always', 'Never'], 0),
      q('Where do you start reading a traceback?', ['The last line: it names the error', 'The first line', 'The middle', 'You cannot read tracebacks'], 0),
      q('What does this print?', ['bad', '5', 'done', 'An error'], 0, 'int("5a") raises ValueError, which is caught.', ['try:', '    print(int("5a"))', 'except ValueError:', '    print("bad")']),
    ]),
  },
  {
    week: 12,
    platform: 'python',
    activityLabel: 'Python Lab project: robust CSV Data Analyzer (load → clean → analyse → report)',
    adaptation: FILES_ADAPTATION,
    hook: 'Real datasets are messy: blank cells, typos, negative prices. Your CSV Data Analyzer will clean them, explain what it skipped and export a trustworthy report.',
    explain: [
      'Sketch the flow before coding: load → validate/clean → analyse → report.',
      'clean_rows() decides, for every row, whether to keep it, fix it or skip it, and counts the skipped rows so the report is honest.',
      'Analysis: totals, averages, min/max and each category’s share of the total.',
      'Test with bad data on purpose: blank, negative and text values, a missing file and an empty file. Verify 5 numbers by hand or in a spreadsheet.',
    ],
    vocab: {
      Dataset: 'A collection of related data, often a table.',
      'Data cleaning': 'Fixing or removing incorrect, incomplete or invalid data.',
      'Invalid row': 'A row that breaks a rule, e.g. a missing or negative amount.',
      Report: 'The summary a program produces for people to read.',
    },
    handsOn: {
      intro: 'Keep, fix or skip? Decide for each row of a sales file (date, category, amount).',
      activity: sort('Cleaning decisions', 'Sort each row.', ['Keep', 'Fix', 'Skip and count'], [
        ['2026-02-01, books, 12.50', 0],
        ['2026-02-02, Books , 8.00 (extra spaces, capital B)', 1, 'Strip spaces and lowercase the category.'],
        ['2026-02-03, food, (blank amount)', 2, 'No amount means no sale to count.'],
        ['2026-02-04, food, -5.00', 2, 'A negative sale is impossible here.'],
        ['2026-02-05, toys, twelve', 2, 'Not a number.'],
      ]),
    },
    environment: py(
      'adv-12-csv-analyzer.py',
      `# Week 12 project: CSV Data Analyzer
import csv
import json
from pathlib import Path

Path("sales.csv").write_text("""date,category,amount
2026-02-01,books,12.50
2026-02-02, Books ,8.00
2026-02-03,food,
2026-02-04,food,-5.00
2026-02-05,toys,twelve
2026-02-06,food,6.40
2026-02-07,toys,19.99
2026-02-08,books,22.00
2026-02-09,food,4.10
""", encoding="utf-8")


def load_csv(path):
    try:
        with open(path, newline="", encoding="utf-8") as f:
            return list(csv.DictReader(f))
    except FileNotFoundError:
        print(f"File not found: {path}")
        return []


def clean_rows(rows):
    clean, skipped = [], []
    for row in rows:
        category = (row.get("category") or "").strip().lower()
        try:
            amount = float(row.get("amount") or "")
        except ValueError:
            skipped.append((row, "amount is not a number"))
            continue
        if amount < 0:
            skipped.append((row, "negative amount"))
            continue
        clean.append({"date": row["date"], "category": category, "amount": amount})
    return clean, skipped


def analyse(rows):
    totals = {}
    for r in rows:
        totals[r["category"]] = totals.get(r["category"], 0) + r["amount"]
    amounts = [r["amount"] for r in rows]
    return {
        "rows": len(rows),
        "total": round(sum(amounts), 2),
        "average": round(sum(amounts) / len(amounts), 2) if amounts else 0,
        "min": min(amounts, default=0),
        "max": max(amounts, default=0),
        "by_category": {c: round(t, 2) for c, t in sorted(totals.items())},
    }


rows, skipped = clean_rows(load_csv("sales.csv"))
report = analyse(rows)
print(json.dumps(report, indent=2))
print(f"Skipped {len(skipped)} rows:")
for row, reason in skipped:
    print(" ", row["date"], "-", reason)

# YOUR TURN
# 1. export_report(report, path) saving report.json, plus each category's percentage share.
# 2. Add a filter: only rows for one category, or between two dates (ISO dates compare as text!).
# 3. Run with "missing.csv" and with an empty file. Does anything crash?
`,
      `import csv
import json
from pathlib import Path

Path("sales.csv").write_text("date,category,amount\\n2026-02-01,books,12.50\\n2026-02-02, Books ,8.00\\n2026-02-03,food,\\n2026-02-06,food,6.40\\n2026-02-07,toys,19.99\\n2026-02-08,books,22.00\\n", encoding="utf-8")
Path("empty.csv").write_text("", encoding="utf-8")

def load_csv(path):
    try:
        with open(path, newline="", encoding="utf-8") as f:
            return list(csv.DictReader(f))
    except FileNotFoundError:
        print(f"File not found: {path}")
        return []

def clean_rows(rows):
    clean = []
    for row in rows:
        try:
            amount = float(row.get("amount") or "")
        except ValueError:
            continue
        if amount >= 0:
            clean.append({"date": row["date"], "category": row["category"].strip().lower(), "amount": amount})
    return clean

def analyse(rows):
    totals = {}
    for r in rows:
        totals[r["category"]] = totals.get(r["category"], 0) + r["amount"]
    grand = sum(totals.values())
    return {
        "rows": len(rows),
        "total": round(grand, 2),
        "share_percent": {c: round(t / grand * 100, 1) for c, t in sorted(totals.items())} if grand else {},
    }

def filter_rows(rows, category=None, start="0000-01-01", end="9999-12-31"):
    return [r for r in rows if (category is None or r["category"] == category) and start <= r["date"] <= end]

def export_report(report, path):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)

rows = clean_rows(load_csv("sales.csv"))
export_report(analyse(rows), "report.json")
print(Path("report.json").read_text(encoding="utf-8"))
print("Books only:", analyse(filter_rows(rows, "books")))
print("1–6 Feb:", analyse(filter_rows(rows, start="2026-02-01", end="2026-02-06")))
print("Missing file:", analyse(clean_rows(load_csv("missing.csv"))))
print("Empty file:", analyse(clean_rows(load_csv("empty.csv"))))
`,
      'A JSON report with 6 clean rows, total 72.99 and totals for books, food and toys, then “Skipped 3 rows” with a reason for each.',
    ),
    challenge: {
      criteria: [
        'The dataset has at least 30 rows (yours, or a mix of good and bad sample rows).',
        'Bad rows are skipped or fixed, and the report says how many and why.',
        'Missing and empty files are handled politely.',
        'report.json is exported, and 5 results are verified by hand or in a spreadsheet.',
        'You explain one data problem your program handles.',
      ],
    },
    debug: {
      intro: 'The analyzer crashes on a file with only a header row.',
      activity: bug(
        'Empty data',
        'Which line raises ZeroDivisionError?',
        ['amounts = [r["amount"] for r in rows]', 'average = sum(amounts) / len(amounts)', 'print(round(average, 2))'],
        1,
        ['average = sum(amounts) / len(amounts) if amounts else 0', 'average = sum(amounts) // len(amounts)', 'average = len(amounts) / sum(amounts)'],
        'With no rows, len(amounts) is 0. Check for an empty list before dividing.',
        true,
      ),
    },
    check: quiz([
      q('Why should a report say how many rows were skipped?', ['So readers know how much data the results are based on', 'It is required by csv', 'To make the file longer', 'It is not useful'], 0),
      q('Is "2026-02-10" <= "2026-02-09" True or False?', ['False', 'True', 'An error', 'It depends on the computer'], 0, 'ISO dates (YYYY-MM-DD) compare correctly as text.'),
      q('Which is the best order?', ['Load → clean → analyse → report', 'Report → load → clean', 'Analyse → load → report', 'Clean → report → load'], 0),
    ]),
  },
];
