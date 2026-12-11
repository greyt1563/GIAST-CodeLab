import type { LessonContent, PythonEnvironment } from '../../src/courses/types';
import { bug, fill, match, mc, order, q, quiz } from '../helpers';
import { starterFor } from './python-starters';

const PY_CHANGE =
  'Approved change: Python starts in Week 58 and runs in GIAST CodeLab\'s built-in Python Lab (real Python 3 running inside the browser, no install and no account) instead of IDLE, Trinket or Replit. The desktop turtle module needs a Tk window, so Python Lab provides a browser turtle with the same commands (import turtle, t = turtle.Turtle(), t.forward(100) ...). The Google Colab notebooks from the earlier release are still offered as an optional download.';

const PY_STEPS = [
  'Read the starter code in the editor below. Lines starting with # are comments: Python skips them.',
  'Press ▶ Run (or Ctrl+Enter) and watch the turtle draw on the right.',
  'Change one number, run again, and see what changed.',
  'Do the "YOUR TURN" task written in the comments.',
  'Your code saves in this browser automatically. Use ⬇ Download .py to keep a copy.',
];

const env = (week: number, notebook: string, expected: string): PythonEnvironment => {
  const s = starterFor(week);
  return { kind: 'python', file: s.file, starter: s.starter, solution: s.solution, notebook, steps: PY_STEPS, expected };
};

/** Young Innovators Module 8: Visual Python & Creative Programming (Weeks 58–63). Source: Young Innovators PDF pages 78–83. */
export const lessons: LessonContent[] = [
  {
    week: 58,
    platform: 'python',
    activityLabel: 'Python Lab (turtle) + matching (blocks → Python) + find the error',
    approvedChange: PY_CHANGE,
    explain: [
      'Python is a text programming language used by NASA, Google and game studios. Instead of snapping blocks, you type commands.',
      'Syntax is the spelling and punctuation rules of a language. Python is picky: "forward" works, "forwrad" does not, and capital letters matter.',
      'import brings in a library of extra commands. We import a turtle library, then make a turtle: t = turtle.Turtle().',
      'Commands have arguments inside brackets: t.forward(100) moves 100 steps. It is just like Scratch’s "move (100) steps"!',
    ],
    vocab: {
      Python: 'A popular text-based programming language.',
      Syntax: 'The exact spelling and punctuation rules of a programming language.',
      Import: 'Bring a library of extra commands into your program.',
      Turtle: 'A drawing cursor you control with code.',
      Command: 'One instruction, like t.forward(100).',
      Argument: 'The value inside the brackets, like the 100 in t.forward(100).',
    },
    guided: {
      intro: 'Your first Python lines, explained character by character.',
      steps: [
        'import turtle  → bring in the turtle drawing library.',
        't = turtle.Turtle()  → create a turtle and name it t.',
        't.forward(100)  → t moves forward 100 steps. The dot means "t, do this".',
        't.right(90)  → t turns right 90 degrees.',
      ],
    },
    handsOn: {
      intro: 'From blocks to text: match each Scratch block to its Python command.',
      activity: match('Blocks to Python', 'Match each Scratch block with the Python turtle command.', [
        ['move (100) steps', 't.forward(100)'],
        ['turn ↻ (90) degrees', 't.right(90)'],
        ['turn ↺ (45) degrees', 't.left(45)'],
        ['pen up', 't.penup()'],
        ['pen down', 't.pendown()'],
        ['set pen color to red', 't.pencolor("red")'],
      ], 'Scratch block', 'Python'),
    },
    environment: env(58, 'yi-58-meet-python.ipynb', 'A turtle drawing made from your own typed Python commands: a line pattern and your first initial.'),
    challenge: {
      task: 'Write a 12-line Python script that draws your initial letter or a geometric labyrinth.',
      criteria: ['At least 12 lines of turtle commands.', 'Uses forward, right/left and penup/pendown.', 'The code runs without errors.'],
    },
    debug: {
      intro: 'This program stops with an error. Find the typo.',
      activity: bug(
        'Typo trouble',
        'Which line causes the error?',
        ['import turtle', 't = turtle.Turtle()', 't.forwrad(100)', 't.right(90)'],
        2,
        ['t.forward(100)', 't.Forward(100)', 'forward t 100'],
        '"forwrad" is not a turtle command, so Python stops with an AttributeError ("Turtle has no attribute forwrad"). Python commands must be spelled exactly, in lowercase.',
        true,
      ),
    },
    check: quiz([
      q('What does import do?', ['Brings in a library of commands', 'Deletes the program', 'Draws a square'], 0),
      q('In t.forward(100), the 100 is the…', ['argument', 'library', 'turtle'], 0),
      q('Which line is correct Python?', ['t.left(90)', 't.Left(90)', 't left 90'], 0, 'Python is case-sensitive and needs the dot and brackets.'),
    ]),
    extension: 'Try t.shape("turtle") and colours like t.pencolor("#ff6600") or t.pencolor("purple").',
    expected: 'Your first working Python turtle drawing, saved in Python Lab (and as a .py file).',
  },
  {
    week: 59,
    platform: 'python',
    activityLabel: 'Python Lab (filled polygons) + fill the missing code + find the error',
    approvedChange: PY_CHANGE,
    explain: [
      'To draw a regular polygon, the turtle turns by the exterior angle: 360 ÷ number of sides.',
      'Triangle: 360 ÷ 3 = 120°. Square: 90°. Pentagon: 72°. Hexagon: 60°. Octagon: 45°.',
      'A for loop repeats code: for i in range(4): repeats the indented lines 4 times, just like Scratch’s repeat block.',
      'Fill a shape: t.fillcolor("cyan"), t.begin_fill(), draw ALL the sides, then t.end_fill().',
    ],
    vocab: {
      Angle: 'How much the turtle turns.',
      Degree: 'The unit for measuring angles; a full turn is 360°.',
      Polygon: 'A closed shape with straight sides.',
      Fill: 'Colour the inside of a closed shape.',
      Heading: 'The direction the turtle faces.',
      Function: 'A named command; here we use built-in ones like begin_fill().',
    },
    guided: {
      intro: 'A filled square.',
      steps: [
        't.fillcolor("cyan")',
        't.begin_fill()',
        'for i in range(4):',
        '    t.forward(100)',
        '    t.right(90)',
        't.end_fill()   ← after the loop, when the shape is closed',
      ],
    },
    handsOn: {
      intro: 'Polygon cards: fill in the missing numbers.',
      activity: fill('Polygon code', 'Complete the code that draws a filled hexagon.', ['t.fillcolor("orange")', 't.begin_fill()', null, '    t.forward(80)', null, null], ['for i in range(6):', '    t.right(60)', 't.end_fill()'], ['for i in range(4):', '    t.right(90)', 't.begin_fill()'], true),
    },
    environment: env(59, 'yi-59-shapes-and-angles.ipynb', 'A Geometric Shape Gallery: four filled polygons in different colours and pen sizes.'),
    challenge: {
      task: 'Create a Geometric Shape Gallery with 4 different filled polygons, each with its own colour and border thickness.',
      criteria: ['4 different polygons.', 'Each one filled.', 'Different pen sizes or colours.'],
    },
    debug: {
      intro: 'The fill looks torn: only part of the square is coloured.',
      activity: bug(
        'Torn fill',
        'Find the misplaced line.',
        ['t.fillcolor("cyan")', 't.begin_fill()', 'for i in range(4):', '    t.forward(100)', '    t.end_fill()', '    t.right(90)'],
        4,
        ['Move t.end_fill() after the loop, with no indent', 'Delete t.begin_fill()', 'Change range(4) to range(2)'],
        'end_fill() inside the loop fills before the square is closed. Call it once, after the last side.',
        true,
      ),
    },
    check: quiz([
      q('Exterior angle for a pentagon?', ['72°', '90°', '108°'], 0, '360 ÷ 5 = 72.'),
      q('Which line repeats code 8 times?', ['for i in range(8):', 'repeat 8', 'for 8:'], 0),
      q('Where does t.end_fill() go?', ['After the shape is closed', 'Before begin_fill()', 'Inside the loop'], 0),
    ]),
    extension: 'Combine a square and a triangle (with aligned coordinates) to draw a house.',
    expected: 'A Python gallery of four filled polygons.',
  },
  {
    week: 60,
    platform: 'python',
    activityLabel: 'Python Lab (functions) + ordering + find the error (indentation)',
    approvedChange: PY_CHANGE,
    explain: [
      'A function is a named block of code you can run again and again. It is like making your own block in Scratch.',
      'Define it with def, a name, brackets and a colon: def draw_square():',
      'The lines inside the function must be indented (4 spaces). Python uses indentation to know what belongs inside.',
      'Call the function by writing its name with brackets: draw_square(). Write once, use many times!',
    ],
    vocab: {
      Function: 'A named, reusable set of instructions.',
      'Define (`def`)': 'The keyword that creates a new function.',
      Call: 'Run a function by writing its name with brackets.',
      Encapsulation: 'Wrapping steps inside one named function.',
      Reusability: 'Using the same code many times without retyping it.',
      Parameter: 'An input value a function can receive (next week!).',
    },
    guided: {
      intro: 'Define once, call three times.',
      steps: [
        'def draw_square():',
        '    for i in range(4):',
        '        t.forward(50)',
        '        t.right(90)',
        'Then: draw_square(), move with penup/goto/pendown, draw_square() again.',
      ],
    },
    handsOn: {
      intro: 'Put the lines of a function program in the right order.',
      activity: order('Build a function', 'Order the lines so the program defines draw_flower() and then calls it.', [
        'def draw_flower():',
        '    for i in range(6):',
        '        t.circle(30)',
        '        t.right(60)',
        'draw_flower()',
      ]),
    },
    environment: env(60, 'yi-60-reusable-functions.ipynb', 'A city skyline or night sky drawn by calling your own functions many times.'),
    challenge: {
      task: 'Draw a city skyline or starry night by writing at least 2 functions (e.g. draw_building() and draw_star()) and calling them repeatedly.',
      criteria: ['At least 2 functions defined with def.', 'Each function is called at least twice.', 'No repeated copy-pasted drawing code.'],
    },
    debug: {
      intro: 'Python says IndentationError.',
      activity: bug(
        'Missing indent',
        'Which line is not indented correctly?',
        ['def draw_square():', 'for i in range(4):', '        t.forward(50)', '        t.right(90)', 'draw_square()'],
        1,
        ['    for i in range(4):   (indent 4 spaces inside the def)', 'for i in range(5):', 'def draw_square()'],
        'Everything inside the function must be indented under the def line.',
        true,
      ),
    },
    check: quiz([
      q('Which keyword defines a function?', ['def', 'fun', 'make'], 0),
      q('How do you call draw_star?', ['draw_star()', 'def draw_star', 'call draw_star'], 0),
      q('Why use functions?', ['Write code once and reuse it', 'To make programs longer', 'Python needs them for every line'], 0),
    ]),
    extension: 'Inside each function, lift the pen and jump to a start position so every shape begins cleanly.',
    expected: 'A skyline or night sky built from reusable functions.',
  },
  {
    week: 61,
    platform: 'python',
    activityLabel: 'Python Lab (parameters, spirals) + predict the output + find the error',
    approvedChange: PY_CHANGE,
    explain: [
      'A parameter lets a function take an input: def draw_star(size): … t.forward(size).',
      'When you call draw_star(50) the argument 50 goes into size. draw_star(150) draws a bigger star with the same code!',
      'A variable can change inside a loop. for x in range(100): t.forward(x * 2) makes each line a bit longer: a spiral.',
      'Tiny changes to the turn (90° vs 91°) make the spiral twist. That is how generative art works.',
    ],
    vocab: {
      Parameter: 'The named input in a function definition, e.g. size.',
      Argument: 'The actual value you pass in, e.g. 50.',
      'Dynamic Variable': 'A variable whose value changes while the program runs.',
      Increment: 'Increase a value by a step each time.',
      Spiral: 'A line that winds around and grows outwards.',
      Scale: 'The size of a drawing, made bigger or smaller.',
    },
    guided: {
      intro: 'One function, many sizes.',
      steps: [
        'def draw_star(size):',
        '    for i in range(5):',
        '        t.forward(size)',
        '        t.right(144)',
        'draw_star(50) then draw_star(150): same code, different sizes.',
      ],
    },
    handsOn: {
      intro: 'Predict the output before you run it.',
      activity: mc('Predict the drawing', 'Read the code and predict what happens.', [
        q('What does this draw?', ['A star with sides of 80', 'A square', 'Nothing'], 0, undefined, ['def draw_star(size):', '    for i in range(5):', '        t.forward(size)', '        t.right(144)', '', 'draw_star(80)']),
        q('How long is the 10th line drawn?', ['18 steps', '20 steps', '200 steps'], 0, 'range starts at 0, so the 10th value of x is 9, and 9 × 2 = 18.', ['for x in range(100):', '    t.forward(x * 2)', '    t.right(91)']),
        q('What changes if we use t.right(90) instead of 91?', ['The spiral becomes a square spiral with no twist', 'It draws circles', 'It stops'], 0, undefined, ['for x in range(100):', '    t.forward(x * 2)', '    t.right(90)']),
      ]),
    },
    environment: env(61, 'yi-61-parameters-and-spirals.ipynb', 'Stars in several sizes, an expanding spiral and a parameterised mandala.'),
    challenge: {
      task: 'Build a generative visualiser: parameterised functions that draw geometric mandalas of different sizes.',
      criteria: ['At least one function with a size parameter.', 'Called with at least 3 different sizes.', 'Uses a loop to repeat and rotate the shape.'],
    },
    debug: {
      intro: 'Python says TypeError: missing 1 required positional argument.',
      activity: bug(
        'Missing argument',
        'Which line causes the error?',
        ['def draw(size):', '    t.circle(size)', '', 'draw()'],
        3,
        ['draw(40)', 'def draw():', 'draw(size)'],
        'draw needs a value for size. Pass an argument: draw(40).',
        true,
      ),
    },
    check: quiz([
      q('In def draw_star(size):, size is a…', ['parameter', 'loop', 'library'], 0),
      q('In draw_star(150), 150 is the…', ['argument', 'function', 'turtle'], 0),
      q('What makes a spiral grow?', ['Increasing the forward distance each loop', 'Turning 0 degrees', 'Using penup'], 0),
    ]),
    extension: 'Add a second parameter for colour: def draw_shape(size, color_name):',
    expected: 'Parameterised functions and a generative spiral or mandala.',
  },
  {
    week: 62,
    platform: 'python',
    activityLabel: 'Python Lab (mini challenge) + code tracing MCQ + find the error',
    approvedChange: PY_CHANGE,
    explain: [
      'Reverse engineering means looking at a finished drawing and working out the code that made it.',
      'Look for repetition: if a pattern repeats, there is a loop. If a shape repeats at different sizes, there is a function with a parameter.',
      'Code tracing means running the program in your head, line by line, before the computer does.',
      'Three kinds of bugs: syntax errors (typos), indentation errors, and logic errors (it runs but does the wrong thing).',
    ],
    vocab: {
      'Reverse Engineer': 'Work backwards from a result to the steps that made it.',
      'Code Tracing': 'Following code step by step in your head.',
      'Mental Model': 'Your picture in your head of how the code works.',
      Challenge: 'A problem to solve with your skills.',
      Solution: 'Code that correctly solves the problem.',
    },
    guided: {
      intro: 'Reverse engineering a hypnotic tunnel.',
      steps: [
        'Observation: many squares, each a little bigger and a little rotated.',
        'So: a draw_square(size) function…',
        '…called in a loop where size grows and the turtle turns a few degrees each time.',
      ],
    },
    handsOn: {
      intro: 'Bug relay: classify each broken script and trace the output.',
      activity: mc('Python bug relay', 'Read each script and answer.', [
        q('What kind of error is this?', ['Syntax error (missing colon)', 'Logic error', 'No error'], 0, undefined, ['for i in range(4)', '    t.forward(50)']),
        q('What kind of error is this?', ['Indentation error', 'Syntax error in a word', 'No error'], 0, undefined, ['def tri():', 't.forward(50)']),
        q('This should draw a triangle. What kind of error is it?', ['Logic error (turn should be 120)', 'Syntax error', 'Indentation error'], 0, undefined, ['for i in range(3):', '    t.forward(80)', '    t.right(60)']),
        q('Trace it: what is printed?', ['6', '3', '123'], 0, '0+1+2+3 = 6', ['total = 0', 'for n in range(4):', '    total = total + n', 'print(total)']),
      ]),
    },
    environment: env(62, 'yi-62-python-mini-challenge.ipynb', 'One completed mini-challenge: the Hypnotic Tunnel, the Snowflake or the Arcade Logo.'),
    challenge: {
      task: 'Choose one tiered mini-challenge (Hypnotic Tunnel, Snowflake or Retro Arcade Logo) and code it in Python.',
      criteria: ['The drawing matches the description.', 'Uses at least one loop and one function.', 'You can explain how you reverse-engineered it.'],
    },
    debug: {
      intro: 'The spiral turned into a blob.',
      activity: bug(
        'Blob spiral',
        'This should draw a square spiral with a slight twist. Which line is wrong?',
        ['for x in range(100):', '    t.forward(x * 2)', '    t.right(9)'],
        2,
        ['    t.right(91)', '    t.right(900)', '    t.forward(9)'],
        'A 9° turn curls the line into a tight blob. 90° gives a square spiral; 91° adds the twist.',
        true,
      ),
    },
    check: quiz([
      q('A pattern that repeats suggests…', ['a loop', 'an import', 'a typo'], 0),
      q('A missing colon after for … is a…', ['syntax error', 'logic error', 'feature'], 0),
      q('Code tracing means…', ['running the code in your head step by step', 'copying code', 'deleting code'], 0),
    ]),
    extension: 'Code golf: solve your challenge in as few lines as possible while keeping it readable.',
    expected: 'A solved mini-challenge program and the bug relay answers.',
  },
  {
    week: 63,
    platform: 'python',
    activityLabel: 'Python Lab (gallery piece + comments) + checklist + feedback',
    approvedChange: PY_CHANGE,
    adaptation: 'Canva display cards are replaced by the built-in planner. The drawing is exported with Python Lab\'s "Save PNG" or "Save SVG" buttons instead of an .eps file.',
    overrides: {
      extension: 'Export your drawing with the "Save PNG" or "Save SVG" button under the turtle drawing, then print it as a physical art badge.',
    },
    explain: [
      'Comments start with # and Python ignores them. They explain your code to people, including future you.',
      'Good comments say WHY: "# draw 12 petals, turning 30° each so they make a full circle".',
      'A header comment at the top gives the title, the author and what the program does.',
      'Before exhibiting, clean up: remove leftover test lines, make sure the whole program runs from top to bottom, and end with turtle.done() so the drawing stays on screen cleanly.',
    ],
    vocab: {
      Documentation: 'Writing that explains how code works.',
      'Comment (`#`)': 'A note in code that Python ignores.',
      Gallery: 'A place to show finished work.',
      Presentation: 'Showing and explaining your work to others.',
      Milestone: 'An important point reached in a journey.',
    },
    guided: {
      intro: 'Professional comments.',
      steps: [
        '# Title: Galaxy Mandala   # Author: (your first name)',
        '# This program draws a mandala using a petal function and a loop.',
        'def petal(size):   # draws one petal of any size',
        'Comment the loop: # 12 petals × 30° = 360°, a full circle',
      ],
    },
    handsOn: {
      intro: 'Peer code review: check your partner’s Python program.',
      activity: { type: 'checklist', title: 'Code review checklist', prompt: 'Tick each item when it is true for the program you are reviewing.', items: ['There is a header comment with title and purpose.', 'Every function has a comment explaining what it does.', 'Indentation is neat and consistent (4 spaces).', 'Names are descriptive (draw_petal, not dp).', 'No leftover test lines.', 'The program runs from top to bottom without errors.'] },
    },
    environment: env(63, 'yi-63-creative-gallery.ipynb', 'A polished, fully commented Python artwork ready for the gallery, exported as a PNG or SVG picture.'),
    challenge: {
      task: 'Finalise your Python gallery project with full comments, and prepare a 90-second demonstration walkthrough.',
      criteria: ['Functional execution (35%): the program runs cleanly top to bottom and ends with turtle.done().', 'Code modularity and loops (30%): uses your own functions and loops.', 'Comments and structure (20%): header comment and a comment for every function.', 'Defense and explanation (15%): a 90-second walkthrough planned.'],
      activity: { type: 'planner', title: '90-second walkthrough', prompt: 'Plan your talk.', fields: [{ label: 'What it is', hint: 'Title and idea' }, { label: 'How it works', hint: 'Your main function and loop', long: true }, { label: 'The maths', hint: 'e.g. 12 × 30° = 360°' }, { label: 'What I learned', hint: 'One thing about Python' }] },
    },
    debug: {
      intro: 'Pre-exhibition clean-up: which line should be removed?',
      activity: bug(
        'Leftover line',
        'Which line is a leftover that would break the clean run?',
        ['# Galaxy Mandala by Asha', 'def petal(size):', '    t.circle(size, 60)', 'petal(', 'for i in range(12):'],
        3,
        ['Delete the unfinished line "petal("', 'Delete the header comment', 'Delete the for loop'],
        'An unfinished line like "petal(" is a syntax error. Comments never break the program.',
        true,
      ),
    },
    check: quiz([
      q('Comments start with…', ['#', '//', '<!--'], 0),
      q('Python runs comments?', ['No, it ignores them', 'Yes, as commands', 'Only on Mondays'], 0),
      q('A good comment explains…', ['why the code does something', 'nothing', 'the colour of the screen'], 0),
    ]),
    expected: 'A commented, gallery-ready Python artwork and a 90-second walkthrough plan.',
  },
];
