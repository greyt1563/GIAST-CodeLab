import type {
  ChecklistActivity,
  ConnectionCheckActivity,
  DuplicateFinderActivity,
  FeedbackActivity,
  ImageLabActivity,
  PlannerActivity,
  TaskBoardActivity,
} from '../../src/activities/types';
import type { FoundationLessonContent } from '../../src/courses/types';
import { bug, match, mc, order, q, quiz, sort, tf } from '../helpers';
import { DUPLICATE_ADAPTATION, GUI_ADAPTATION, IMAGE_ADAPTATION, INTERNET_ADAPTATION, py } from './shared';

/** Grade 4: Python Builder + Creative Coding (Weeks 49–64). Source: Foundation_Program_Presentation.pdf pages 59–75. */

const checklist = (title: string, prompt: string, items: string[]): ChecklistActivity => ({ type: 'checklist', title, prompt, items });
const planner = (title: string, prompt: string, fields: PlannerActivity['fields']): PlannerActivity => ({ type: 'planner', title, prompt, fields });
const feedback = (title: string, prompt: string, sampleFeedback: string[]): FeedbackActivity => ({ type: 'feedback', title, prompt, sampleFeedback });
const taskBoard = (title: string, prompt: string, starterTasks: string[]): TaskBoardActivity => ({ type: 'task-board', title, prompt, starterTasks });

const GUI = { gui: true } as const;

/** The Week 53 Snake game: playable in the CodeLab Browser GUI and in real Tkinter. */
export const SNAKE_GAME = `# Week 53: Snake game with tkinter (Canvas + key bindings + an after() game loop)
import tkinter as tk
import random

CELL = 20          # size of one grid square in pixels
COLS = 20          # board width in squares
ROWS = 15          # board height in squares
SPEED = 150        # milliseconds between moves
MOVES = {"Up": (0, -1), "Down": (0, 1), "Left": (-1, 0), "Right": (1, 0)}
OPPOSITE = {"Up": "Down", "Down": "Up", "Left": "Right", "Right": "Left"}

window = tk.Tk()
window.title("Snake")
score_label = tk.Label(window, text="Score: 0", font=("Arial", 14, "bold"))
score_label.pack()
canvas = tk.Canvas(window, width=COLS * CELL, height=ROWS * CELL, bg="black")
canvas.pack()
status = tk.Label(window, text="Arrow keys move. Space pauses. R restarts.")
status.pack()
buttons = tk.Frame(window)
buttons.pack()

snake = []
direction = "Right"
next_direction = "Right"
food = (0, 0)
score = 0
running = False
paused = False
loop_id = None


def place_food():
    free = [(x, y) for x in range(COLS) for y in range(ROWS) if (x, y) not in snake]
    return random.choice(free)


def draw():
    canvas.delete("all")
    fx, fy = food
    canvas.create_oval(fx * CELL + 2, fy * CELL + 2, fx * CELL + CELL - 2, fy * CELL + CELL - 2, fill="red", tags="food")
    for i, (x, y) in enumerate(snake):
        colour = "yellow" if i == 0 else "lime"
        canvas.create_rectangle(x * CELL, y * CELL, x * CELL + CELL, y * CELL + CELL, fill=colour, outline="black", tags="snake")


def schedule():
    global loop_id
    loop_id = window.after(SPEED, step)


def step():
    global direction, food, score, running, loop_id
    loop_id = None
    if not running or paused:
        return
    direction = next_direction
    dx, dy = MOVES[direction]
    head_x, head_y = snake[0]
    new_head = (head_x + dx, head_y + dy)
    hit_wall = not (0 <= new_head[0] < COLS and 0 <= new_head[1] < ROWS)
    if hit_wall or new_head in snake[:-1]:
        running = False
        canvas.create_text(COLS * CELL // 2, ROWS * CELL // 2, text="GAME OVER", fill="white", font=("Arial", 24, "bold"), tags="gameover")
        status.config(text="Game over! Score " + str(score) + ". Press R or Restart.")
        return
    snake.insert(0, new_head)
    if new_head == food:
        score = score + 1
        score_label.config(text="Score: " + str(score))
        food = place_food()
    else:
        snake.pop()           # no food: the tail moves forward too
    draw()
    schedule()


def restart(event=None):
    global snake, direction, next_direction, food, score, running, paused, loop_id
    if loop_id is not None:
        window.after_cancel(loop_id)
        loop_id = None
    snake = [(5, 7), (4, 7), (3, 7)]
    direction = next_direction = "Right"
    score = 0
    running = True
    paused = False
    food = place_food()
    score_label.config(text="Score: 0")
    status.config(text="Arrow keys move. Space pauses. R restarts.")
    draw()
    schedule()


def turn(event):
    global next_direction
    if event.keysym in MOVES and event.keysym != OPPOSITE[direction]:
        next_direction = event.keysym


def toggle_pause(event=None):
    global paused
    if not running:
        return
    paused = not paused
    status.config(text="Paused. Press Space or Resume." if paused else "Arrow keys move. Space pauses. R restarts.")
    pause_button.config(text="Resume" if paused else "Pause")
    if not paused and loop_id is None:
        schedule()


pause_button = tk.Button(buttons, text="Pause", command=toggle_pause)
pause_button.pack(side="left")
tk.Button(buttons, text="Restart", command=restart).pack(side="left")
for key in MOVES:
    window.bind("<" + key + ">", turn)
window.bind("<space>", toggle_pause)
window.bind("r", restart)

restart()
window.mainloop()

# YOUR TURN: make the snake speed up a little every time it eats,
# or keep a high score that survives a restart.
`;

const SNAKE_SOLUTION = SNAKE_GAME.replace(
  '        food = place_food()\n    else:',
  '        food = place_food()\n        global SPEED\n        SPEED = max(60, SPEED - 5)   # speed up as the snake grows\n    else:',
).replace('# YOUR TURN: make the snake speed up a little every time it eats,\n# or keep a high score that survives a restart.\n', '# Solution idea: the game speeds up every time the snake eats.\n');

const CONNECTION: ConnectionCheckActivity = {
  type: 'connection-check',
  title: 'Internet Connection Check (real, safe)',
  prompt: 'Press Check connection. CodeLab asks only its own website for a tiny file and reports whether it answered. Try it twice.',
};
const IMAGE_CONVERT: ImageLabActivity = {
  type: 'image-lab',
  mode: 'convert',
  title: 'JPG → PNG converter (in your browser)',
  prompt: 'Choose a JPG photo. CodeLab converts it to PNG on this device: compare before and after, then download the PNG. Try two photos.',
};
const IMAGE_CARTOON: ImageLabActivity = {
  type: 'image-lab',
  mode: 'cartoon',
  title: 'Photo Cartoonifier (in your browser)',
  prompt: 'Choose a photo, then change the colour levels and outline strength. Your original stays unchanged; download the cartoon version.',
};
const DUPLICATES: DuplicateFinderActivity = {
  type: 'duplicate-finder',
  title: 'Duplicate File Finder (never deletes)',
  prompt: 'Choose several files (include one copy on purpose). CodeLab fingerprints each file with SHA-256 and lists groups of identical files.',
};

export const lessons: FoundationLessonContent[] = [
  {
    week: 49,
    platform: 'python-gui',
    activityLabel: 'CodeLab Browser GUI: first Tkinter-style window + GUI or text sort',
    adaptation: GUI_ADAPTATION,
    hook: 'Until now your programs lived in text output. Today you open your first window: the start of real apps!',
    explain: [
      'A GUI (Graphical User Interface) uses windows, buttons and pictures instead of only text.',
      'Python’s Tkinter library builds GUIs: import tkinter as tk, then window = tk.Tk().',
      'window.title("My First Window") sets the title and window.geometry("400x300") sets the size.',
      'window.mainloop() keeps the window open and waiting for clicks. In CodeLab the window is drawn on this page.',
    ],
    vocab: {
      GUI: 'Graphical User Interface: windows, buttons and visuals.',
      Tkinter: 'Python’s built-in library for making windows.',
      Window: 'The main box an app appears in.',
      'mainloop()': 'Keeps the window open and listening for events.',
    },
    handsOn: {
      intro: 'GUI or text-only?',
      activity: sort('GUI or text?', 'Sort each program.', ['GUI', 'Text-only'], [
        ['A web browser', 0],
        ['Your Week 32 to-do list', 1],
        ['Minecraft', 0],
        ['A calculator app on a phone', 0],
        ['python my_name.py in a terminal', 1],
      ]),
    },
    environment: py(
      'fp-49-first-window.py',
      `# Week 49: My first window
import tkinter as tk

window = tk.Tk()
window.title("My First Window")
window.geometry("400x300")
window.mainloop()

# YOUR TURN: change the title to something personal and try another size.
`,
      `import tkinter as tk

window = tk.Tk()
window.title("Ana's Super App")
window.geometry("500x200")
tk.Label(window, text="Coming soon: my first GUI app!", font=("Arial", 16)).pack(pady=20)
window.mainloop()
`,
      'An empty application window titled “My First Window” appears.',
      GUI,
    ),
    challenge: {
      criteria: ['Your own window with a custom title.', 'A custom size with geometry().', 'A screenshot (or a description) ready for next class.'],
    },
    debug: {
      intro: 'Which line has the bug?',
      activity: bug('Window bug', 'Find the line.', ['import tkinter as tk', 'window = tk.tk()', 'window.title("Hi")', 'window.mainloop()'], 1, ['window = tk.Tk()', 'window = Tk.tk()', 'window = tk.window()'], 'Python is case-sensitive: the class is Tk with a capital T.', true),
    },
    check: quiz([
      q('What does GUI stand for?', ['Graphical User Interface', 'Great Useful Idea', 'General Unit Input'], 0),
      q('Which line sets the window size?', ['window.geometry("400x300")', 'window.size(400)', 'window.title("400x300")'], 0),
      q('What does mainloop() do?', ['Keeps the window open and listening', 'Closes the window', 'Draws a loop'], 0),
    ]),
  },
  {
    week: 50,
    platform: 'python-gui',
    activityLabel: 'CodeLab Browser GUI: label, entry, button + match widgets',
    adaptation: GUI_ADAPTATION,
    hook: 'Windows need things inside them. Today you add widgets: labels, text boxes and buttons.',
    explain: [
      'A widget is any GUI element. Label shows text, Entry lets the user type, Button can be clicked.',
      'Create a widget inside the window: tk.Label(window, text="Name:").',
      'A widget appears only after you place it: .pack() stacks widgets from top to bottom.',
      'Options customise widgets: bg (background), fg (text colour), font=("Arial", 14).',
    ],
    vocab: {
      Widget: 'A GUI element such as a label, entry or button.',
      Label: 'Shows text.',
      Entry: 'A one-line box the user can type in.',
      Button: 'Something the user can click.',
      'pack()': 'Places a widget in the window, stacked in order.',
    },
    handsOn: {
      intro: 'Match each widget to what it does.',
      activity: match('Widgets', 'Match the code to its widget.', [
        ['tk.Label(window, text="Hi")', 'Shows text'],
        ['tk.Entry(window)', 'A box to type in'],
        ['tk.Button(window, text="Go")', 'Something to click'],
        ['bg="yellow"', 'Background colour'],
      ], 'Code', 'Job'),
    },
    environment: py(
      'fp-50-widgets.py',
      `# Week 50: Windows and widgets
import tkinter as tk

window = tk.Tk()
window.title("Sign-up form")

title = tk.Label(window, text="Join the Coding Club!", font=("Arial", 16, "bold"), fg="navy")
title.pack(pady=5)
tk.Label(window, text="Name:").pack()
name_entry = tk.Entry(window)
name_entry.pack()
tk.Button(window, text="Submit", bg="lightgreen").pack(pady=5)   # not connected yet

window.mainloop()

# YOUR TURN: add labelled entry boxes for age and hobby. Change colours and fonts.
`,
      `import tkinter as tk

window = tk.Tk()
window.title("Sign-up form")
tk.Label(window, text="Join the Coding Club!", font=("Arial", 16, "bold"), fg="navy").pack(pady=5)
for label in ["Name:", "Age:", "Hobby:"]:
    tk.Label(window, text=label).pack()
    tk.Entry(window).pack()
tk.Button(window, text="Submit", bg="lightgreen").pack(pady=8)
window.mainloop()
`,
      'A window showing a label, an empty text box and a button, stacked vertically.',
      GUI,
    ),
    challenge: {
      criteria: ['3 labelled entry boxes: name, age and hobby.', 'A Submit button.', 'At least one custom colour or font.'],
    },
    debug: {
      intro: 'The button does not appear. Which line is missing something?',
      activity: bug('Invisible widget', 'Find the line.', ['import tkinter as tk', 'window = tk.Tk()', 'button = tk.Button(window, text="Go")', 'window.mainloop()'], 2, ['button = tk.Button(window, text="Go"); button.pack()', 'button = tk.Button(text="Go")', 'button.show()'], 'A widget is only shown after you place it with .pack() (or grid/place).', true),
    },
    check: quiz([
      q('Which widget lets the user type?', ['Entry', 'Label', 'Button'], 0),
      q('What does pack() do?', ['Places the widget in the window', 'Deletes it', 'Colours it'], 0),
      q('fg="red" changes…', ['the text colour', 'the background', 'the size'], 0),
    ]),
  },
  {
    week: 51,
    platform: 'python-gui',
    activityLabel: 'CodeLab Browser GUI: buttons and events + find the command bug',
    adaptation: GUI_ADAPTATION,
    hook: 'Time to make buttons DO something. Every click can run your own Python function.',
    explain: [
      'command=submit connects a button to a function. The function runs when the button is clicked.',
      'Functions used like this are called event handlers.',
      'entry.get() reads what the user typed at the moment of the click.',
      'label.config(text="…") updates a label while the app is running.',
    ],
    vocab: {
      Event: 'Something that happens, like a click or a key press.',
      'Event handler': 'A function that runs when an event happens.',
      'command=': 'Connects a button to a function.',
      '.get()': 'Reads the text in an Entry.',
      '.config()': 'Changes a widget’s options while the app runs.',
    },
    handsOn: {
      intro: 'Put the event-handler program in order.',
      activity: order('Make the button work', 'Arrange the lines.', ['def submit():', '    name = name_entry.get()', '    result.config(text="Welcome, " + name + "!")', 'button = tk.Button(window, text="Submit", command=submit)']),
    },
    environment: py(
      'fp-51-events.py',
      `# Week 51: Buttons and events
import tkinter as tk

def submit():
    name = name_entry.get()
    result.config(text="Welcome, " + name + "!")

def clear():
    name_entry.delete(0, tk.END)
    result.config(text="")

window = tk.Tk()
window.title("Sign-up form")
tk.Label(window, text="Name:").pack()
name_entry = tk.Entry(window)
name_entry.pack()
tk.Button(window, text="Submit", command=submit).pack()
tk.Button(window, text="Clear", command=clear).pack()
result = tk.Label(window, text="", font=("Arial", 14), fg="green")
result.pack(pady=5)
window.mainloop()

# YOUR TURN: read all 3 entries (name, age, hobby) and show a personal message.
# Bonus: a button that changes the window background: window.configure(bg="lightblue")
`,
      `import tkinter as tk

def submit():
    name = name_entry.get().strip() or "friend"
    age = age_entry.get().strip()
    hobby = hobby_entry.get().strip()
    result.config(text="Welcome, " + name + "! At " + age + " you'll love coding and " + hobby + ".")

def party():
    window.configure(bg="lightyellow")

window = tk.Tk()
window.title("Sign-up form")
tk.Label(window, text="Name:").pack()
name_entry = tk.Entry(window)
name_entry.pack()
tk.Label(window, text="Age:").pack()
age_entry = tk.Entry(window)
age_entry.pack()
tk.Label(window, text="Hobby:").pack()
hobby_entry = tk.Entry(window)
hobby_entry.pack()
tk.Button(window, text="Submit", command=submit).pack()
tk.Button(window, text="Colour!", command=party).pack()
result = tk.Label(window, text="", wraplength=300)
result.pack()
window.mainloop()
`,
      'Typing a name and clicking Submit updates the label to say “Welcome, [name]!”.',
      GUI,
    ),
    challenge: {
      criteria: ['Submit reads all 3 entries with .get().', 'A personalised welcome message appears with .config().', 'Bonus: a Clear button or a colour button.'],
    },
    debug: {
      intro: 'The message appears as soon as the program starts, and clicking does nothing. Which line?',
      activity: bug('command=submit()', 'Find the line.', ['def submit():', '    result.config(text="Hi!")', 'button = tk.Button(window, text="Go", command=submit())'], 2, ['button = tk.Button(window, text="Go", command=submit)', 'button = tk.Button(window, text="Go", command="submit")', 'button = tk.Button(window, submit)'], 'command=submit() CALLS the function immediately and passes its result (None). Pass the function itself: command=submit.', true),
    },
    check: quiz([
      q('How do you connect a button to a function?', ['command=my_function', 'click=my_function()', 'button(my_function)'], 0),
      q('What does entry.get() return?', ['The text typed in the entry', 'The button', 'A number always'], 0),
      q('How do you change a label’s text later?', ['label.config(text="New")', 'label = "New"', 'label.text("New")'], 0),
    ]),
  },
  {
    week: 52,
    platform: 'python-gui',
    activityLabel: 'Mini project: My First Tkinter App (plan widgets, build, test, present)',
    adaptation: GUI_ADAPTATION,
    hook: 'Design and build your own interactive app from scratch: you choose what it does!',
    explain: [
      'Choose an idea: a pizza party planner, a mood tracker or a mini quiz with buttons.',
      'Sketch the window on paper first: which labels, entries and buttons does it need?',
      'Connect at least one button to a function that reads input and updates a label with a result.',
      'Test with 3 different inputs, including a strange one like an empty box.',
    ],
    vocab: {
      Wireframe: 'A simple sketch of where things go on the screen.',
      Layout: 'How widgets are arranged in a window.',
      Polish: 'Small improvements that make an app look and feel finished.',
    },
    handsOn: {
      intro: 'Plan your app.',
      activity: planner('App plan', 'Plan before you build.', [
        { label: 'App idea', hint: 'e.g. Pizza Party Planner' },
        { label: 'Widgets I need', hint: '2 entries, 1 button, 1 result label', long: true },
        { label: 'What the button does', hint: 'Reads the entries and shows the result', long: true },
        { label: 'My 3 test inputs', hint: 'including an empty or silly one' },
      ]),
    },
    environment: py(
      'fp-52-my-first-app.py',
      `# Week 52: My First Tkinter App: Pizza Party Planner
import tkinter as tk

SLICES_PER_PIZZA = 8

def plan():
    try:
        people = int(people_entry.get())
        slices = int(slices_entry.get())
    except ValueError:
        result.config(text="Please type whole numbers.", fg="red")
        return
    total = people * slices
    pizzas = (total + SLICES_PER_PIZZA - 1) // SLICES_PER_PIZZA   # round up
    result.config(text="Order " + str(pizzas) + " pizzas (" + str(total) + " slices).", fg="darkgreen")

window = tk.Tk()
window.title("Pizza Party Planner")
tk.Label(window, text="🍕 Pizza Party Planner", font=("Arial", 18, "bold")).pack(pady=5)
tk.Label(window, text="How many people?").pack()
people_entry = tk.Entry(window)
people_entry.pack()
tk.Label(window, text="Slices per person?").pack()
slices_entry = tk.Entry(window)
slices_entry.pack()
tk.Button(window, text="Plan my party", command=plan, bg="orange").pack(pady=5)
result = tk.Label(window, text="", font=("Arial", 14))
result.pack()
window.mainloop()

# YOUR TURN: build your own app idea, or add one polish feature to this one.
`,
      `import tkinter as tk

moods = []

def add_mood(mood):
    moods.append(mood)
    history.config(text="Today: " + " ".join(moods[-10:]))
    count.config(text=str(len(moods)) + " moods logged")

window = tk.Tk()
window.title("Mood Tracker")
window.configure(bg="lavender")
tk.Label(window, text="How do you feel?", font=("Arial", 18, "bold"), bg="lavender").pack(pady=5)
row = tk.Frame(window)
row.pack()
for mood in ["😀", "😐", "😢", "😡"]:
    tk.Button(row, text=mood, font=("Arial", 18), command=lambda m=mood: add_mood(m)).pack(side="left")
history = tk.Label(window, text="Today:", bg="lavender")
history.pack(pady=5)
count = tk.Label(window, text="0 moods logged", bg="lavender")
count.pack()
window.mainloop()
`,
      'Your own working GUI app: type, click, and see a meaningful result.',
      GUI,
    ),
    challenge: {
      criteria: ['A window with labels, entries and at least one working button.', 'The button reads input and updates a label.', 'Tested with 3 inputs.', 'One polish feature (colours, bigger title font or a new size).'],
      activity: checklist('Test and present', 'Tick each step.', ['Tested with normal input', 'Tested with an empty box', 'Tested with silly input (letters instead of numbers)', 'Added one polish feature', 'Demonstrated it live and explained each widget']),
    },
    debug: {
      intro: 'Typing “ten” makes the app crash. Which line needs protecting?',
      activity: bug('Crash on letters', 'Find the line.', ['def plan():', '    people = int(people_entry.get())', '    result.config(text=str(people * 2))'], 1, ['    (wrap it in try/except ValueError and show a message)', '    people = people_entry.get()', '    people = int("people")'], 'int("ten") raises a ValueError. Catch it with try/except and show a friendly message instead.', true),
    },
    check: quiz([
      q('What should you do before coding a GUI?', ['Sketch the widgets on paper', 'Nothing', 'Write the mainloop first'], 0),
      q('An empty Entry’s .get() returns…', ['"" (an empty string)', 'None', '0'], 0),
      q('Which is a polish feature?', ['A bigger, coloured title', 'Deleting the button', 'Removing mainloop()'], 0),
    ]),
  },
  {
    week: 53,
    platform: 'python-gui',
    activityLabel: 'Project: Snake game (Canvas, arrow keys, after() loop, food, collisions, pause, restart, score)',
    adaptation: GUI_ADAPTATION,
    hook: 'Build a real, playable game: Snake! Arrow keys steer, food makes you grow, walls end the game.',
    explain: [
      'The board is a Canvas. The snake is a list of (x, y) grid squares; each square is drawn with create_rectangle.',
      'Key bindings: window.bind("<Up>", turn) runs turn(event) when the Up arrow is pressed; event.keysym says which key.',
      'The game loop uses after(150, step): every 150 milliseconds, step() moves the snake and schedules itself again.',
      'Moving = add a new head; if it did not eat food, remove the tail. Hitting a wall or itself is game over.',
    ],
    vocab: {
      Canvas: 'A widget you can draw shapes on with coordinates.',
      'Key binding': 'Connecting a key to a function with bind().',
      'Game loop': 'Code that repeats to update and redraw the game.',
      'after()': 'Runs a function after a delay in milliseconds.',
      Collision: 'When two things in a game touch.',
    },
    handsOn: {
      intro: 'Play the game in the window below, then answer: how does it work?',
      activity: mc('How Snake works', 'Choose the best answer.', [
        q('What makes the snake move by itself?', ['window.after(SPEED, step) calling step() again and again', 'A while True loop', 'The arrow keys'], 0),
        q('What happens to the tail when the snake does NOT eat?', ['It is removed with snake.pop()', 'It stays', 'It turns red'], 0),
        q('Why can the snake not reverse straight back?', ['The OPPOSITE check ignores that key', 'Python forbids it', 'The canvas is too small'], 0),
      ]),
    },
    environment: py('fp-53-snake.py', SNAKE_GAME, SNAKE_SOLUTION, 'A playable Snake game: arrows steer, red food adds a point, walls or your own tail end the game; Space pauses and R restarts.', {
      gui: true,
      steps: [
        'Press ▶ Run. The game board appears in the CodeLab Browser GUI panel.',
        'Click the board once so it has keyboard focus, then use the arrow keys.',
        'Eat the red food to score. Space (or Pause) pauses and resumes; R (or Restart) starts again.',
        'Read step(), turn() and restart() in the code. Then do the YOUR TURN idea at the bottom.',
        'Use ⬇ Download .py to keep it: it also runs with real Tkinter on a computer.',
      ],
    }),
    challenge: {
      criteria: ['All 4 arrow keys change direction.', 'The snake moves smoothly with an after() loop.', 'Food appears at a random place and adds to the score.', 'Bonus: speed up or a high score.'],
    },
    debug: {
      intro: 'The snake moves once and then stops. Which line is missing in step()?',
      activity: bug('Frozen snake', 'What is missing at the end of step()?', ['def step():', '    move_snake()', '    draw()', '    # (end of step)'], 3, ['    window.after(SPEED, step)', '    step', '    window.mainloop()'], 'The game loop only continues if step() schedules itself again with after().', true),
    },
    check: quiz([
      q('What does window.bind("<Left>", turn) do?', ['Runs turn when the Left arrow is pressed', 'Moves the window left', 'Draws a left arrow'], 0),
      q('after(150, step) means…', ['run step after 150 milliseconds', 'run step 150 times', 'wait 150 seconds'], 0),
      q('How is the snake stored?', ['As a list of (x, y) squares', 'As one number', 'As a string'], 0),
    ]),
    extension: 'Add walls in the middle of the board, or make the snake wrap around the edges instead of crashing.',
  },
  {
    week: 54,
    platform: 'python-gui',
    activityLabel: 'Project: Digital Clock and Countdown Timer (datetime + after)',
    adaptation: GUI_ADAPTATION,
    hook: 'Build two tools that tick by themselves: a live digital clock and a countdown timer.',
    explain: [
      'datetime.datetime.now().strftime("%H:%M:%S") gives the time as text, like 14:05:09.',
      'A function that updates a label and then calls window.after(1000, itself) runs every second.',
      'Countdown: read the starting seconds from an Entry, then subtract 1 every second.',
      'When it reaches 0, show “Time’s up!” and stop scheduling.',
    ],
    vocab: {
      'datetime.now()': 'The current date and time.',
      'strftime()': 'Formats a date or time as text.',
      Countdown: 'Counting down to zero.',
      Mode: 'Which tool is active (clock or timer).',
    },
    handsOn: {
      intro: 'Put the countdown tick in order.',
      activity: order('Countdown tick', 'Arrange the lines.', ['def tick():', '    global seconds', '    seconds = seconds - 1', '    label.config(text=str(seconds))', '    if seconds > 0: window.after(1000, tick)', '    else: label.config(text="Time\'s up!")']),
    },
    environment: py(
      'fp-54-clock-timer.py',
      `# Week 54: Digital clock and countdown timer
import tkinter as tk
import datetime

window = tk.Tk()
window.title("Clock and Timer")

clock = tk.Label(window, text="", font=("Courier", 32, "bold"), fg="blue")
clock.pack(pady=5)

def update_clock():
    clock.config(text=datetime.datetime.now().strftime("%H:%M:%S"))
    window.after(1000, update_clock)   # run again in 1 second

tk.Label(window, text="Countdown seconds:").pack()
seconds_entry = tk.Entry(window, width=6)
seconds_entry.insert(0, "10")
seconds_entry.pack()
timer = tk.Label(window, text="", font=("Arial", 24))
timer.pack(pady=5)
remaining = 0
timer_id = None

def tick():
    global remaining, timer_id
    if remaining > 0:
        timer.config(text=str(remaining))
        remaining = remaining - 1
        timer_id = window.after(1000, tick)
    else:
        timer.config(text="Time's up!", fg="red")
        timer_id = None

def start_timer():
    global remaining, timer_id
    if timer_id is not None:
        window.after_cancel(timer_id)
    text = seconds_entry.get().strip()
    if not text.isdigit():
        timer.config(text="Type whole seconds", fg="red")
        return
    remaining = int(text)
    timer.config(fg="black")
    tick()

tk.Button(window, text="Start countdown", command=start_timer).pack()
update_clock()
window.mainloop()

# YOUR TURN: one window with a button that switches between Clock and Timer modes.
`,
      `import tkinter as tk
import datetime

window = tk.Tk()
window.title("Clock / Timer")
display = tk.Label(window, text="", font=("Courier", 32, "bold"))
display.pack(pady=5)
mode = "clock"
remaining = 0

def update():
    global remaining
    if mode == "clock":
        display.config(text=datetime.datetime.now().strftime("%H:%M:%S"))
    elif remaining > 0:
        display.config(text=str(remaining))
        remaining = remaining - 1
    else:
        display.config(text="Time's up!")
    window.after(1000, update)

def switch():
    global mode, remaining
    if mode == "clock":
        mode = "timer"
        remaining = 10
        switch_button.config(text="Switch to Clock")
    else:
        mode = "clock"
        switch_button.config(text="Switch to Timer")

switch_button = tk.Button(window, text="Switch to Timer", command=switch)
switch_button.pack()
update()
window.mainloop()
`,
      'A clock that updates every second and a countdown that ends with “Time’s up!”.',
      GUI,
    ),
    challenge: {
      criteria: ['A clock updating every second with after().', 'A countdown from a number the user types.', '“Time’s up!” at zero.', 'Bonus: one window with a Clock/Timer switch button.'],
    },
    debug: {
      intro: 'The clock shows the time once and then freezes. Which line is missing?',
      activity: bug('Frozen clock', 'What is missing?', ['def update_clock():', '    clock.config(text=time_now())', '    # end of function'], 2, ['    window.after(1000, update_clock)', '    update_clock', '    time.sleep(1)'], 'The function must schedule itself again with after(1000, …). (time.sleep would freeze the whole window.)', true),
    },
    check: quiz([
      q('after(1000, f) waits…', ['1 second', '1000 seconds', '1 minute'], 0),
      q('Why not use a while loop with sleep in a GUI?', ['It freezes the window', 'It is faster', 'It is required'], 0),
      q('"%H:%M:%S" shows…', ['hours:minutes:seconds', 'the date', 'the year'], 0),
    ]),
  },
  {
    week: 55,
    platform: 'python',
    activityLabel: 'Python Lab: ASCII art with nested loops + gallery walk',
    hook: 'You do not need a paint program to make art: characters and loops are enough!',
    explain: [
      'ASCII art arranges characters like *, # and @ to make pictures.',
      '"*" * 5 makes *****. " " * 3 makes three spaces for centring.',
      'Nested loops (a loop inside a loop) build rows and columns.',
      'A pyramid: for each row i, print spaces (height - i) then stars (2 × i - 1).',
    ],
    vocab: {
      'ASCII art': 'Pictures made from text characters.',
      'Nested loop': 'A loop inside another loop.',
      Row: 'One horizontal line of output.',
      Pattern: 'Something that repeats in a regular way.',
    },
    handsOn: {
      intro: 'Which code makes which shape?',
      activity: match('Shape code', 'Match the code to the shape it prints.', [
        ['for i in range(1, 4): print("*" * i)', 'A right triangle (*, **, ***)'],
        ['for i in range(3): print("***")', 'A 3 × 3 square'],
        ['for i in range(3, 0, -1): print("*" * i)', 'An upside-down triangle'],
      ], 'Code', 'Shape'),
    },
    environment: py(
      'fp-55-ascii-art.py',
      `# Week 55: ASCII art
height = 5
for i in range(1, height + 1):            # a pyramid
    print(" " * (height - i) + "*" * (2 * i - 1))

print()
for row in range(4):                      # nested loops: a checkerboard
    line = ""
    for col in range(8):
        line = line + ("#" if (row + col) % 2 == 0 else ".")
    print(line)

print()
word = input("Word for a banner: ").upper()
print("=" * (len(word) + 4))
print("| " + word + " |")
print("=" * (len(word) + 4))

# YOUR TURN: design your own original ASCII art: initials, an animal or a pattern.
`,
      `def diamond(size):
    for i in range(1, size + 1):
        print(" " * (size - i) + "*" * (2 * i - 1))
    for i in range(size - 1, 0, -1):
        print(" " * (size - i) + "*" * (2 * i - 1))

diamond(4)
print("  /\\\\_/\\\\")
print(" ( o.o )")
print("  > ^ <")
for i in range(5):
    print(("<>" * (i + 1)).center(12))
`,
      'A star pyramid, a checkerboard and a banner with your word.',
      { sampleInputs: ['python'] },
    ),
    challenge: {
      criteria: ['A pyramid or triangle made with loops.', 'One original design: name banner, picture or pattern.', 'Spacing adjusted until it looks right.', 'Shared in the class gallery walk.'],
    },
    debug: {
      intro: 'The pyramid leans to the left. Which line is missing?',
      activity: bug('Leaning pyramid', 'Which line needs spaces?', ['height = 4', 'for i in range(1, height + 1):', '    print("*" * (2 * i - 1))'], 2, ['    print(" " * (height - i) + "*" * (2 * i - 1))', '    print("*" * i)', '    print(" " * i + "*")'], 'Each row needs (height - i) spaces in front to centre the stars.', true),
    },
    check: quiz([
      q('What does "ab" * 3 print?', ['ababab', 'ab3', 'aaabbb'], 0),
      q('A loop inside a loop is called…', ['a nested loop', 'a double print', 'a function'], 0),
      q('How many stars in row 3 of the pyramid (2 × i - 1)?', ['5', '3', '6'], 0),
    ]),
  },
  {
    week: 56,
    platform: 'python-gui',
    activityLabel: 'CodeLab Browser GUI: Canvas bar chart and shape patterns',
    adaptation: GUI_ADAPTATION,
    hook: 'Numbers come alive as pictures. Today you draw a bar chart and patterns with code.',
    explain: [
      'A Canvas has coordinates: (0, 0) is the top-left corner; x goes right and y goes DOWN.',
      'create_rectangle(x1, y1, x2, y2, fill="blue") draws a bar; create_oval draws circles; create_line draws lines.',
      'A loop over the data draws one bar per value: the bar height is value × scale.',
      'This links back to Month 11: maths meets code, now with visuals.',
    ],
    vocab: {
      Coordinate: 'A position (x, y) on the canvas.',
      'Bar chart': 'A chart where bar heights show values.',
      Scale: 'How many pixels one unit becomes.',
      'create_oval()': 'Draws a circle or oval inside a box.',
    },
    handsOn: {
      intro: 'Canvas coordinates: true or false?',
      activity: tf('Canvas coordinates', 'Decide each statement.', [
        ['(0, 0) is the top-left corner.', true],
        ['Bigger y values are higher up the canvas.', false, 'y grows downwards on a canvas.'],
        ['A taller bar needs a smaller top y value.', true],
        ['create_oval(10, 10, 50, 50) draws a circle 40 pixels wide.', true],
      ]),
    },
    environment: py(
      'fp-56-bar-chart.py',
      `# Week 56: Bar chart with Canvas
import tkinter as tk

votes = {"Apple": 8, "Banana": 5, "Mango": 11, "Grapes": 3}
colours = ["red", "gold", "orange", "purple"]
WIDTH, HEIGHT = 420, 260
SCALE = 18                 # pixels per vote

window = tk.Tk()
window.title("Favourite fruit votes")
canvas = tk.Canvas(window, width=WIDTH, height=HEIGHT, bg="white")
canvas.pack()

canvas.create_line(30, HEIGHT - 30, WIDTH - 10, HEIGHT - 30)       # x axis
for i, (fruit, count) in enumerate(votes.items()):
    x = 50 + i * 90
    top = HEIGHT - 30 - count * SCALE
    canvas.create_rectangle(x, top, x + 60, HEIGHT - 30, fill=colours[i], tags="bar")
    canvas.create_text(x + 30, top - 10, text=str(count))
    canvas.create_text(x + 30, HEIGHT - 15, text=fruit)

window.mainloop()

# YOUR TURN: chart your own data, then draw a row of circles with a loop.
`,
      `import tkinter as tk

window = tk.Tk()
window.title("Patterns")
canvas = tk.Canvas(window, width=400, height=220, bg="black")
canvas.pack()
colours = ["red", "orange", "yellow", "lime", "cyan", "blue", "violet"]
for i in range(7):
    x = 20 + i * 52
    canvas.create_oval(x, 20, x + 44, 64, fill=colours[i], tags="circle")
for size in range(10, 120, 20):
    canvas.create_rectangle(200 - size, 150 - size // 2, 200 + size, 150 + size // 2, outline=colours[size // 20 % 7])
window.mainloop()
`,
      'A bar chart whose bar heights reflect each value.',
      GUI,
    ),
    challenge: {
      criteria: ['Your own data in a dictionary or list.', 'A loop draws one bar or shape per value.', 'Labels show the values or names.', 'Changed data/colours and saw the chart update.'],
    },
    debug: {
      intro: 'The bars grow downwards from the top. Which line is wrong?',
      activity: bug('Upside-down bars', 'Find the line.', ['for i, v in enumerate(values):', '    x = 50 + i * 80', '    canvas.create_rectangle(x, 0, x + 50, v * 10)'], 2, ['    canvas.create_rectangle(x, 230 - v * 10, x + 50, 230)', '    canvas.create_rectangle(x, v, x, v)', '    canvas.create_oval(x, 0, x + 50, v * 10)'], 'y grows downwards, so a bar must start at the baseline (230) and go UP to 230 - height.', true),
    },
    check: quiz([
      q('Where is (0, 0) on a canvas?', ['Top-left', 'Bottom-left', 'Centre'], 0),
      q('Which draws a circle?', ['create_oval', 'create_circle', 'create_round'], 0),
      q('Why use a loop for the bars?', ['One bar per value, for any amount of data', 'Loops are required by Canvas', 'To slow it down'], 0),
    ]),
  },
  {
    week: 57,
    platform: 'python',
    activityLabel: 'Extended project part 1: plan + core structure (task board)',
    hook: 'Your biggest project yet: choose an idea that combines at least two skills from the whole program.',
    explain: [
      'Combine skill areas, e.g. GUI + functions, OOP + Tkinter, or files of data + loops.',
      'Write a simple plan: what it does, which widgets/functions/classes it needs and a rough build order.',
      'Build the basic version first (the “core”); add extras later.',
      'Run after every addition: catching errors early is much easier.',
    ],
    vocab: {
      'Extended project': 'A larger project built over several weeks.',
      Core: 'The most important features that must work first.',
      'Build order': 'The order you will build things in.',
      Milestone: 'A checkpoint in a project.',
    },
    handsOn: {
      intro: 'Write your project plan.',
      activity: planner('Extended project plan', 'Plan it before you build it.', [
        { label: 'Project idea', hint: 'e.g. Homework Helper app, Pet Shop game, Spelling Quiz GUI' },
        { label: 'Skill areas it combines', hint: 'e.g. Tkinter + classes' },
        { label: 'Widgets / functions / classes needed', hint: 'List them', long: true },
        { label: 'Build order', hint: '1. window 2. … 3. …', long: true },
      ]),
    },
    environment: py(
      'fp-57-project-skeleton.py',
      `# Week 57: Extended project skeleton (a Homework Helper you can change)
import tkinter as tk

class Task:
    def __init__(self, subject, description):
        self.subject = subject
        self.description = description
        self.done = False

    def label(self):
        return ("✔ " if self.done else "• ") + self.subject + ": " + self.description

tasks = []

def add_task():
    subject = subject_entry.get().strip()
    description = task_entry.get().strip()
    if subject and description:
        tasks.append(Task(subject, description))
        task_entry.delete(0, tk.END)
        refresh()

def refresh():
    task_list.delete(0, tk.END)
    for task in tasks:
        task_list.insert(tk.END, task.label())

window = tk.Tk()
window.title("Homework Helper")
tk.Label(window, text="Subject:").grid(row=0, column=0)
subject_entry = tk.Entry(window)
subject_entry.grid(row=0, column=1)
tk.Label(window, text="Task:").grid(row=1, column=0)
task_entry = tk.Entry(window)
task_entry.grid(row=1, column=1)
tk.Button(window, text="Add", command=add_task).grid(row=2, column=1)
task_list = tk.Listbox(window, width=40, height=8)
task_list.grid(row=3, column=0, columnspan=2)
window.mainloop()

# YOUR TURN: replace this with your own project idea, core features first.
`,
      `import tkinter as tk

class Task:
    def __init__(self, subject, description):
        self.subject = subject
        self.description = description
        self.done = False

    def label(self):
        return ("✔ " if self.done else "• ") + self.subject + ": " + self.description

tasks = [Task("Maths", "Page 12"), Task("Science", "Plant diary")]

def refresh():
    task_list.delete(0, tk.END)
    for task in tasks:
        task_list.insert(tk.END, task.label())
    left.config(text=str(sum(not t.done for t in tasks)) + " tasks left")

def mark_done():
    selected = task_list.curselection()
    if selected:
        tasks[selected[0]].done = True
        refresh()

window = tk.Tk()
window.title("Homework Helper")
task_list = tk.Listbox(window, width=40, height=6)
task_list.pack()
tk.Button(window, text="Mark selected as done", command=mark_done).pack()
left = tk.Label(window, text="")
left.pack()
refresh()
window.mainloop()
`,
      'The basic version of your project runs, even if it is not finished.',
      GUI,
    ),
    challenge: {
      criteria: ['A written plan: what, which parts, build order.', 'Combines at least 2 skill areas.', 'The basic core version runs.', 'Plan shared with a partner for quick feedback.'],
      activity: taskBoard('Project task board', 'Move tasks across as you work.', ['Make the window', 'Add the main widgets', 'Write the main function/class', 'Connect the button', 'Test the core feature']),
    },
    debug: {
      intro: 'The grid layout crashes. Which line mixes layout managers?',
      activity: bug('pack and grid', 'Find the line.', ['title = tk.Label(window, text="Helper")', 'title.grid(row=0, column=0)', 'entry = tk.Entry(window)', 'entry.pack()'], 3, ['entry.grid(row=1, column=0)', 'entry.place()', 'entry.pack(row=1)'], 'In one container, use either grid or pack for all widgets. Real Tkinter refuses to mix them.', true),
    },
    check: quiz([
      q('What should you build first?', ['The core features', 'The fancy colours', 'The ending screen'], 0),
      q('Why run after every addition?', ['To catch errors early', 'Python needs it', 'To make it slower'], 0),
      q('Which combines two skill areas?', ['A Tkinter app that uses a class', 'A single print()', 'A comment'], 0),
    ]),
  },
  {
    week: 58,
    platform: 'python',
    activityLabel: 'Extended project part 2: feature building + progress check',
    hook: 'Keep building! Today your project gets its key features working.',
    explain: [
      'Review last week’s progress and pick the next 2–3 features.',
      'Use the skills you know: functions, classes, loops, dictionaries and Tkinter widgets.',
      'Test after every new feature. If something breaks, the last change is the place to look.',
      'By the end of today the core should work, even if it is not pretty yet.',
    ],
    vocab: {
      Feature: 'Something a program can do.',
      Regression: 'When a new change breaks something that used to work.',
      'Progress check': 'Showing what works so far and getting feedback.',
    },
    handsOn: {
      intro: 'Track your features.',
      activity: taskBoard('Feature board', 'Add your own features and move them as you work.', ['Feature 1', 'Feature 2', 'Feature 3', 'Test everything again']),
    },
    environment: py(
      'fp-58-feature-test.py',
      `# Week 58: test each feature as you add it (a mini test helper)
def check(name, actual, expected):
    if actual == expected:
        print("PASS", name)
    else:
        print("FAIL", name, "- got", actual, "expected", expected)

# Example features from a spelling quiz project
def score_word(guess, answer):
    return 1 if guess.strip().lower() == answer else 0

def level(score):
    if score >= 8:
        return "Gold"
    elif score >= 5:
        return "Silver"
    return "Bronze"

check("exact word", score_word("cat", "cat"), 1)
check("capitals and spaces", score_word(" Cat ", "cat"), 1)
check("wrong word", score_word("dog", "cat"), 0)
check("gold level", level(9), "Gold")
check("bronze level", level(2), "Bronze")

# YOUR TURN: write check() lines for the features of YOUR project.
`,
      `def check(name, actual, expected):
    print("PASS" if actual == expected else "FAIL", name)

def total_price(items):
    return sum(price * qty for price, qty in items)

check("empty basket", total_price([]), 0)
check("one item", total_price([(2.5, 2)]), 5.0)
check("two items", total_price([(1, 3), (4, 1)]), 7)
`,
      'PASS lines for every feature you tested (any FAIL shows what to fix).',
    ),
    challenge: {
      task: 'Add your next 2–3 features, test after each one, and finish with a list of remaining bugs and features for Week 59.',
      criteria: ['2–3 new features added.', 'Core functionality working.', 'Progress demo given to a partner.', 'A list of remaining bugs/features written.'],
      activity: feedback('Progress check feedback', 'Record your partner’s feedback.', ['The add button works great!', 'Suggestion: show a message when the box is empty.']),
    },
    debug: {
      intro: 'A new feature broke an old one. Where do you look first?',
      activity: bug('Regression', 'Which step is the best first move?', ['Feature A worked yesterday', 'Today I added feature B', 'Now feature A is broken', 'Delete the whole project and start again'], 3, ['Check the code changed for feature B first', 'Ignore it', 'Add feature C'], 'The newest change is the most likely cause. Check it first, and test after each change so you find problems quickly.'),
    },
    check: quiz([
      q('A regression is…', ['a new change breaking an old feature', 'a new feature', 'a type of loop'], 0),
      q('When should you test?', ['After every feature', 'Only at the very end', 'Never'], 0),
      q('Core functionality means…', ['the main things the project must do', 'the colours', 'the comments'], 0),
    ]),
  },
  {
    week: 59,
    platform: 'revision',
    activityLabel: 'Debugging workshop: sort bug types + print tracing + rubber duck',
    hook: 'Every programmer spends lots of time debugging. Today you learn to do it like a detective, not a guesser.',
    explain: [
      'Syntax errors break Python’s rules (missing colon). Runtime errors happen while running (ZeroDivisionError). Logic errors run but give the wrong answer.',
      'Read the error message: the last line names the error, and the line number shows where.',
      'Add temporary print() statements to trace what your program is doing, then remove them.',
      'Rubber duck debugging: explain your code line by line to a partner (or a toy duck). You often spot the bug yourself!',
    ],
    vocab: {
      'Syntax error': 'Code that breaks the writing rules.',
      'Runtime error': 'An error that happens while the program runs.',
      'Logic error': 'The program runs but gives the wrong result.',
      Tracing: 'Printing values to see what the program is doing.',
      'Rubber duck debugging': 'Explaining code out loud to find bugs.',
    },
    handsOn: {
      intro: 'Sort each bug by type.',
      activity: sort('Bug types', 'Syntax, runtime or logic?', ['Syntax error', 'Runtime error', 'Logic error'], [
        ['if score > 10  (missing colon)', 0],
        ['10 / 0', 1],
        ['average = a + b / 2  (wrong answer, no crash)', 2],
        ['print("hi"  (missing bracket)', 0],
        ['int("ten")', 1],
        ['A countdown that skips 1', 2],
      ]),
    },
    environment: py(
      'fp-59-debugging.py',
      `# Week 59: tracing a logic error with print()
def average(numbers):
    total = 0
    for n in numbers:
        total = total + n
        print("TRACE: n =", n, "total =", total)   # temporary trace line
    return total / len(numbers)

print("Average:", average([4, 8, 6]))

# This function has a LOGIC error: it should count the vowels in a word.
def count_vowels(word):
    count = 0
    for letter in word:
        if letter in "aeiou":
            count = count + 1
    return count

print(count_vowels("Banana"), "(expected 3)")
print(count_vowels("ORANGE"), "(expected 3)")   # prints 0: why?

# YOUR TURN: find and fix the bug, then remove the TRACE line.
`,
      `def average(numbers):
    total = 0
    for n in numbers:
        total = total + n
    return total / len(numbers)

def count_vowels(word):
    count = 0
    for letter in word.lower():      # the fix: compare lowercase letters
        if letter in "aeiou":
            count = count + 1
    return count

print("Average:", average([4, 8, 6]))
print(count_vowels("Banana"), count_vowels("ORANGE"))
`,
      'TRACE lines show each step; the vowel counter is fixed for capital letters.',
    ),
    challenge: {
      task: 'Fix the bugs on your Week 58 list one at a time, rubber-duck your code with a partner and peer-test a classmate’s project with unusual inputs.',
      criteria: ['Every bug on your list fixed or explained.', 'Used print() tracing at least once.', 'Removed leftover trace lines.', 'Checked all widget commands are connected.'],
      activity: checklist('Debugging checklist', 'Tick as you go.', ['Read each error message’s last line', 'Fixed bugs one at a time', 'Used print() to trace a tricky part', 'Explained my code to a partner (rubber duck)', 'Removed test/debug lines', 'Checked every button command']),
    },
    debug: {
      intro: 'This countdown should print 3, 2, 1 but prints 3, 2. Which line has the logic error?',
      activity: bug('Off by one', 'Find the line.', ['for i in range(3, 1, -1):', '    print(i)', 'print("Go!")'], 0, ['for i in range(3, 0, -1):', 'for i in range(3, 1):', 'for i in range(1, 3, -1):'], 'range stops BEFORE the end value. To include 1, the end must be 0.', true),
    },
    check: quiz([
      q('A program runs but gives the wrong answer. That is a…', ['logic error', 'syntax error', 'runtime error'], 0),
      q('What is rubber duck debugging?', ['Explaining code out loud line by line', 'A Python module', 'Deleting code'], 0),
      q('What should you do with trace print() lines at the end?', ['Remove them', 'Keep them forever', 'Make them bigger'], 0),
    ]),
  },
  {
    week: 60,
    platform: 'revision',
    activityLabel: 'Showcase preparation: presentation plan + timed rehearsal + feedback',
    hook: 'A great project deserves a great presentation. Today you polish and rehearse.',
    explain: [
      'Presentation-ready means: core features work, the code is clean and you can explain it clearly.',
      'Structure: what it does → how it works → live demo → one challenge you overcame.',
      'Keep it to 1–2 minutes and time a practice run with a partner.',
      'Prepare answers to 2 questions the audience might ask.',
    ],
    vocab: {
      Rehearse: 'Practise a presentation before the real thing.',
      'Talking point': 'A key idea you want to say.',
      Demo: 'Showing your program working live.',
    },
    handsOn: {
      intro: 'Plan your presentation.',
      activity: planner('Presentation plan', 'Write your talking points.', [
        { label: 'What it does (1 sentence)', hint: 'My app helps…' },
        { label: 'How it works', hint: 'The main function/class/loop', long: true },
        { label: 'Demo steps', hint: '1. Type… 2. Click…', long: true },
        { label: 'One challenge I overcame', hint: 'A bug I fixed' },
        { label: '2 likely questions and my answers', hint: 'Q: … A: …', long: true },
      ]),
    },
    challenge: {
      task: 'Apply your last polish, prepare a 1–2 minute walkthrough and do a timed practice run with a partner.',
      criteria: ['Final polish from your Week 59 notes.', '3 talking points written.', 'One full end-to-end test without interruption.', 'Timed rehearsal: 1–2 minutes.'],
      activity: feedback('Rehearsal feedback', 'Record your partner’s feedback on your practice run.', ['Clear demo!', 'Suggestion: explain the main function more slowly.']),
    },
    debug: {
      intro: 'Which presentation order follows the plan?',
      activity: bug('Mixed-up talk', 'Which step is out of place?', ['1. What it does', '2. One challenge I overcame', '3. How it works', '4. Live demo'], 1, ['2. How it works', '2. Thank you, bye!', '2. Show the code for 10 minutes'], 'The plan is what → how → demo → challenge. The challenge story comes last, after the demo.'),
    },
    check: quiz([
      q('How long should the walkthrough be?', ['1–2 minutes', '20 minutes', '5 seconds'], 0),
      q('Why rehearse?', ['To feel confident and fix problems before the real showcase', 'It is not useful', 'To change the project'], 0),
      q('What comes right after “what it does”?', ['How it works', 'The challenge', 'Questions'], 0),
    ]),
  },
  {
    week: 61,
    platform: 'capstone-tools',
    activityLabel: 'Capstone 1: Internet Connection Checker (real same-origin check + labelled simulation)',
    adaptation: INTERNET_ADAPTATION,
    hook: 'Your first capstone tool: a program that tells you whether the internet is working.',
    explain: [
      'Plan: try to reach a reliable website. If it answers, you are connected; if there is an error, you are not.',
      'A function is_connected() returns True or False, and handles errors with try/except so it never crashes.',
      'Show the result clearly: a green or red status, with a Check Again button.',
      'On a home computer, Python’s requests module does the real check. In CodeLab, the check tool below does a safe real check, and the Python program uses a clearly labelled simulation.',
    ],
    vocab: {
      Connection: 'A working link to the internet.',
      'try / except': 'Runs code and catches errors instead of crashing.',
      Timeout: 'How long to wait before giving up.',
      Simulation: 'A pretend version used for practice.',
    },
    handsOn: {
      intro: 'Do a real check: it asks only the CodeLab website for a tiny file.',
      activity: CONNECTION,
    },
    environment: py(
      'fp-61-connection-checker.py',
      `# Week 61: Internet Connection Checker
# On a home computer with internet, is_connected() could use requests:
#     import requests
#     requests.get("https://www.python.org", timeout=3)
# Python in CodeLab has NO network access (for safety), so this version
# uses a SIMULATED answer that you switch with the checkbox.
import tkinter as tk

def is_connected(simulated_online):
    try:
        if not simulated_online:
            raise ConnectionError("SIMULATED: no network")
        return True
    except ConnectionError:
        return False

def check_again():
    if is_connected(online.get()):
        status.config(text="● Connected (simulated)", fg="green")
    else:
        status.config(text="● Not connected (simulated)", fg="red")

window = tk.Tk()
window.title("Connection Checker (simulation)")
online = tk.BooleanVar(value=True)
status = tk.Label(window, text="Not checked yet", font=("Arial", 18, "bold"))
status.pack(pady=8)
tk.Button(window, text="Simulate: internet ON", command=lambda: online.set(True)).pack()
tk.Button(window, text="Simulate: internet OFF", command=lambda: online.set(False)).pack()
tk.Button(window, text="Check again", command=check_again).pack(pady=5)
check_again()
window.mainloop()
`,
      `# Terminal version with a loop (simulation, labelled)
def is_connected(answer):
    try:
        if answer != "on":
            raise ConnectionError("SIMULATED: no network")
        return True
    except ConnectionError as error:
        print("(", error, ")")
        return False

while True:
    state = input("Simulate the internet (on/off), or q to quit: ").strip().lower()
    if state == "q":
        break
    print("Connected!" if is_connected(state) else "Not connected.")
`,
      'A clear green or red status that updates when you press Check again.',
      { gui: true, sampleInputs: ['on', 'off', 'q'] },
    ),
    challenge: {
      criteria: ['is_connected() returns True or False and never crashes.', 'Clear result (green/red or a message).', 'A Check Again button (Tkinter) or a loop (terminal).', 'Tested in a connected and a (simulated) disconnected state.'],
    },
    debug: {
      intro: 'With no internet this program crashes instead of saying “Not connected”. Which line needs try/except?',
      activity: bug('Crash when offline', 'Find the line.', ['import requests', 'def is_connected():', '    requests.get("https://www.python.org", timeout=3)', '    return True'], 2, ['    (wrap it in try: … except Exception: return False)', '    requests.get("www")', '    return False'], 'When there is no connection, requests.get raises an error. try/except catches it so the function can return False.', true),
    },
    check: quiz([
      q('What does try/except do?', ['Catches errors instead of crashing', 'Repeats code', 'Deletes errors from Python'], 0),
      q('Why does CodeLab’s Python use a simulation here?', ['Python in CodeLab has no network access, for safety', 'The internet is broken', 'requests is a game'], 0),
      q('What does the real check tool contact?', ['Only the CodeLab website', 'Every website', 'Your email'], 0),
    ]),
  },
  {
    week: 62,
    platform: 'capstone-tools',
    activityLabel: 'Capstone 2: JPG→PNG converter (browser image tool) + file-name logic in Python',
    adaptation: IMAGE_ADAPTATION,
    hook: 'Build a tool that converts photos from JPG to PNG, and keeps the original safe.',
    explain: [
      'JPG and PNG are image formats. JPG is small for photos; PNG keeps sharp edges and can be transparent.',
      'With Pillow on a computer: Image.open("cat.jpg").save("cat.png"). Pillow is installed with pip by an adult.',
      'In CodeLab, the image tool below does the conversion in your browser: nothing is uploaded and the original file is unchanged.',
      'The Python program practises the logic: check the file name ends in .jpg, make the new .png name and loop over a whole folder list.',
    ],
    vocab: {
      JPG: 'A compressed image format, good for photos.',
      PNG: 'A lossless image format that can be transparent.',
      Pillow: 'A Python image library (installed with pip on a computer).',
      Extension: 'The end of a file name that shows its type, like .png.',
    },
    handsOn: {
      intro: 'Convert two of your own JPG photos.',
      activity: IMAGE_CONVERT,
    },
    environment: py(
      'fp-62-jpg-to-png.py',
      `# Week 62: JPG -> PNG file-name logic
# With Pillow on a computer the real conversion is:
#     from PIL import Image
#     Image.open(old_name).save(new_name)
def png_name(file_name):
    base = file_name.rsplit(".", 1)[0]
    return base + ".png"

def is_jpg(file_name):
    return file_name.lower().endswith((".jpg", ".jpeg"))

name = input("Image file name: ")
if is_jpg(name):
    print("Would save", name, "as", png_name(name))
else:
    print("That is not a JPG file.")

# YOUR TURN: loop over a whole 'folder' of names and convert every .jpg.
folder = ["beach.jpg", "notes.txt", "Dog.JPEG", "logo.png", "party.jpg"]
`,
      `def png_name(file_name):
    return file_name.rsplit(".", 1)[0] + ".png"

folder = ["beach.jpg", "notes.txt", "Dog.JPEG", "logo.png", "party.jpg"]
converted = 0
for file_name in folder:
    if file_name.lower().endswith((".jpg", ".jpeg")):
        print(file_name, "->", png_name(file_name))
        converted = converted + 1
    else:
        print("skip", file_name)
print(converted, "images converted; originals kept.")
`,
      'cat.jpg would be saved as cat.png, and non-JPG files are skipped.',
      { sampleInputs: ['holiday.jpg'] },
    ),
    challenge: {
      criteria: ['Two JPG photos converted to PNG with the browser tool.', 'Before and after compared; the original is unchanged.', 'Python loop handles a whole list of file names.', 'Non-JPG files are skipped safely.'],
    },
    debug: {
      intro: '"photo.JPG" is skipped by mistake. Which line is the bug?',
      activity: bug('Capital extension', 'Find the line.', ['name = "photo.JPG"', 'if name.endswith(".jpg"):', '    print("convert")'], 1, ['if name.lower().endswith(".jpg"):', 'if name.endswith("JPG"):', 'if name == ".jpg":'], 'endswith is case-sensitive. Lowercase the name first so .JPG and .jpg both match.', true),
    },
    check: quiz([
      q('What does "cat.jpg".rsplit(".", 1)[0] give?', ['cat', 'jpg', 'cat.jpg'], 0),
      q('Is your photo uploaded by the CodeLab tool?', ['No, it is processed on this device', 'Yes, to a server', 'Only on Fridays'], 0),
      q('Which keeps the original safe?', ['Saving the result with a new name', 'Overwriting the original', 'Deleting it'], 0),
    ]),
  },
  {
    week: 63,
    platform: 'capstone-tools',
    activityLabel: 'Capstone 3: Photo Cartoonifier (browser filters) + pixel posterise in Python',
    adaptation: IMAGE_ADAPTATION,
    hook: 'Turn a photo into a cartoon! Fewer colours plus dark outlines make the classic cartoon look.',
    explain: [
      'A picture is a grid of pixels, and each pixel has red, green and blue values from 0 to 255.',
      'Smoothing (blur) removes tiny details. Posterising reduces the number of colours, like a cartoon’s flat paint.',
      'Edge detection finds places where colour changes sharply and draws them dark, like an outline.',
      'With Pillow you would use filters like ImageFilter.SMOOTH and ImageFilter.CONTOUR. CodeLab’s tool does the same ideas in your browser.',
    ],
    vocab: {
      Pixel: 'One tiny dot of colour in an image.',
      RGB: 'Red, green and blue values that mix to make a colour.',
      Posterise: 'Reduce an image to a few flat colours.',
      'Edge detection': 'Finding outlines where colours change sharply.',
      Filter: 'An operation that changes every pixel in a picture.',
    },
    handsOn: {
      intro: 'Cartoonify two photos and try different settings.',
      activity: IMAGE_CARTOON,
    },
    environment: py(
      'fp-63-posterise.py',
      `# Week 63: the posterise idea on a tiny 'image' of grey values (0-255)
image = [
    [12, 40, 90, 130],
    [30, 70, 160, 210],
    [55, 120, 200, 250],
]

def posterise(value, levels):
    step = 256 // levels
    return min(255, (value // step) * step + step // 2)

def show(img):
    for row in img:
        print(" ".join(str(v).rjust(3) for v in row))

print("Original:")
show(image)
print("Posterised to 3 levels:")
show([[posterise(v, 3) for v in row] for row in image])

# YOUR TURN: write an 'edge' check: mark a pixel with # if it differs from
# the pixel on its right by more than 60, else with a dot.
`,
      `image = [
    [12, 40, 90, 130],
    [30, 70, 160, 210],
    [55, 120, 200, 250],
]
for row in image:
    line = ""
    for i in range(len(row) - 1):
        line = line + ("#" if abs(row[i] - row[i + 1]) > 60 else ".")
    print(line)
`,
      'The original grid, then the same grid with only 3 flat grey levels.',
    ),
    challenge: {
      criteria: ['Two photos cartoonified with different settings.', 'Before and after compared; the original kept.', 'One sentence on your favourite setting combination.', 'Python: the edge check prints # where colours change sharply.'],
    },
    debug: {
      intro: 'This posterise gives values above 255. Which line needs a limit?',
      activity: bug('Too bright', 'Find the line.', ['def posterise(value, levels):', '    step = 256 // levels', '    return (value // step) * step + step'], 2, ['    return min(255, (value // step) * step + step // 2)', '    return value * 2', '    return step'], 'Pixel values must stay between 0 and 255. min(255, …) keeps them in range.', true),
    },
    check: quiz([
      q('A pixel’s RGB values go from…', ['0 to 255', '0 to 10', '1 to 100'], 0),
      q('Posterising does what?', ['Reduces the number of colours', 'Adds more colours', 'Makes the picture bigger'], 0),
      q('Edge detection finds…', ['sharp colour changes (outlines)', 'the file name', 'the biggest pixel'], 0),
    ]),
  },
  {
    week: 64,
    platform: 'capstone-tools',
    activityLabel: 'Capstone 4: Duplicate File Finder (hashing, report, never deletes) + final showcase',
    adaptation: DUPLICATE_ADAPTATION,
    hook: 'The final capstone: find duplicate files with digital fingerprints, then present your whole portfolio!',
    explain: [
      'A hash (like SHA-256) is a fingerprint of a file’s contents: identical files always have identical hashes.',
      'Group files by hash: any group with more than one file contains duplicates.',
      'For safety the tool only LISTS duplicates and makes a report. A person decides what to delete.',
      'Final showcase: present 1–2 of your capstone tools and what you learned across all 16 months.',
    ],
    vocab: {
      Hash: 'A short fingerprint calculated from data.',
      'SHA-256': 'A common hash function that gives a 64-character fingerprint.',
      Duplicate: 'An exact copy of something.',
      Report: 'A summary of results you can save.',
      Portfolio: 'Your collection of finished projects.',
    },
    handsOn: {
      intro: 'Choose files (or a folder) and find duplicates. Nothing is deleted or uploaded.',
      activity: DUPLICATES,
    },
    environment: py(
      'fp-64-duplicate-finder.py',
      `# Week 64: Duplicate finder with hashlib (contents are pretend files)
import hashlib

files = {
    "holiday/beach.jpg": b"sand and sea pixels",
    "backup/beach_copy.jpg": b"sand and sea pixels",
    "notes/todo.txt": b"feed the cat",
    "school/todo_old.txt": b"feed the cat",
    "music/song.mp3": b"la la la",
}

groups = {}
for path, content in files.items():
    fingerprint = hashlib.sha256(content).hexdigest()
    groups.setdefault(fingerprint, []).append(path)

for fingerprint, paths in groups.items():
    if len(paths) > 1:
        print("Duplicates (" + fingerprint[:12] + "...):")
        for path in paths:
            print("   ", path)
print("Nothing was deleted. Decide what to remove yourself.")

# YOUR TURN: also count how many bytes the extra copies waste.
`,
      `import hashlib

files = {
    "a.txt": b"hello",
    "b.txt": b"hello",
    "c.txt": b"world",
    "d.txt": b"hello",
}
groups = {}
for path, content in files.items():
    groups.setdefault(hashlib.sha256(content).hexdigest(), []).append((path, len(content)))
wasted = 0
for paths in groups.values():
    if len(paths) > 1:
        print("Same contents:", ", ".join(p for p, size in paths))
        wasted = wasted + paths[0][1] * (len(paths) - 1)
print("Extra copies use", wasted, "bytes. Nothing deleted.")
`,
      'Two groups of duplicates listed with their fingerprints; nothing deleted.',
    ),
    challenge: {
      task: 'Test the finder on files that include at least one intentional duplicate, download the report, then present your favourite capstone tool(s) at the final showcase and write your reflection.',
      criteria: ['A duplicate correctly found and listed.', 'Report downloaded; nothing deleted.', 'Final showcase: a live demo and what you learned across 16 months.', 'Reflection: “My proudest achievement across the Foundation Program was…”'],
      activity: planner('Final reflection and portfolio', 'Your final submission notes (kept in this browser).', [
        { label: 'My 4 capstone tools', hint: 'Connection checker, converter, cartoonifier, duplicate finder', long: true },
        { label: 'The tool I will present and why', hint: 'One or two sentences' },
        { label: 'My proudest achievement across the Foundation Program was…', hint: 'Your own words', long: true },
      ]),
    },
    debug: {
      intro: 'This “duplicate remover” is dangerous. Which line breaks the safety rule?',
      activity: bug('Unsafe remover', 'Find the dangerous line.', ['for paths in groups.values():', '    if len(paths) > 1:', '        print("Duplicates:", paths)', '        os.remove(paths[1])'], 3, ['        report.append(paths)   # list it, let a person decide', '        print(paths[1])', '        paths.sort()'], 'Deleting automatically can destroy the wrong file. A safe tool only lists duplicates and lets a person decide.', true),
    },
    check: quiz([
      q('Two files with the same SHA-256 hash have…', ['the same contents', 'the same name', 'nothing in common'], 0),
      q('What does the CodeLab tool do with duplicates?', ['Lists them and makes a report', 'Deletes them', 'Uploads them'], 0),
      q('What is a portfolio?', ['Your collection of finished projects', 'A hash', 'A folder of duplicates'], 0),
    ]),
  },
];

