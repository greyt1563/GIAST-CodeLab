/**
 * Examples shown above the cells on the Python Lab page. Each one runs in the
 * built-in Python Lab (tests/python/code-examples.test.ts runs them all).
 */
import type { CodeExample } from '../src/courses/types';
import { PLAYGROUND_STARTER } from './young-innovators/python-starters';

export interface LabExample extends CodeExample {
  icon: string;
  description: string;
}

/** The cells a new Python Lab notebook starts with. Each one uses what the cells above it made. */
export const NOTEBOOK_STARTER = `# %%
# Cell 1: press the green Run button on this cell.
name = "Ana"
age = 10
print("Hello, my name is", name)

# %%
# Cell 2: Python remembers name and age from Cell 1.
next_year = age + 1
print("Next year", name, "will be", next_year)

# %%
# Cell 3: draw one coloured petal for every year.
import turtle

colors = ["red", "orange", "gold", "green", "blue", "purple"]
t = turtle.Turtle()
t.speed(5)
for i in range(next_year):
    t.pencolor(colors[i % 6])
    t.circle(80)
    t.right(360 / next_year)
`;

export const PYTHON_LAB_EXAMPLES: LabExample[] = [
  {
    icon: '👋',
    title: 'Hello',
    description: 'Print a message and ask for your name.',
    language: 'python',
    sampleInputs: ['Ana'],
    code: `print("Hello, GIAST!")
name = input("What is your name? ")
print("Nice to meet you, " + name + "!")
`,
  },
  {
    icon: '🔢',
    title: 'Guess the Number',
    description: 'A game: the computer picks a number from 1 to 20 and gives you hints.',
    language: 'python',
    sampleInputs: ['10', '15', '12'],
    code: `import random

secret = random.randint(1, 20)
tries = 0
print("I am thinking of a number from 1 to 20.")

while True:
    guess = int(input("Your guess: "))
    tries = tries + 1
    if guess < secret:
        print("Too low!")
    elif guess > secret:
        print("Too high!")
    else:
        print("Yes! It was", secret, "- you needed", tries, "tries.")
        break
`,
  },
  {
    icon: '🎨',
    title: 'Turtle Art',
    description: 'Draw a colourful spiral of circles with the turtle.',
    language: 'python',
    code: PLAYGROUND_STARTER,
  },
  {
    icon: '✖️',
    title: 'Times Table',
    description: 'Use a loop to print any times table.',
    language: 'python',
    sampleInputs: ['7'],
    code: `number = int(input("Which times table? "))

for i in range(1, 11):
    print(i, "x", number, "=", i * number)
`,
  },
  {
    icon: '🪟',
    title: 'Click Counter Window',
    description: 'A small app window with a button (tkinter style).',
    language: 'python',
    gui: true,
    code: `import tkinter as tk

count = 0

def click():
    global count
    count = count + 1
    label.config(text="Clicks: " + str(count))

window = tk.Tk()
window.title("Click Counter")
label = tk.Label(window, text="Clicks: 0")
label.pack()
tk.Button(window, text="Click me!", command=click).pack()
window.mainloop()
`,
  },
];
