/**
 * Code examples shown as real, formatted code on lesson pages ("Try it" section),
 * keyed by lesson id. Each one is the PDF's live-coding demo written out as a
 * complete, runnable program (the PDF prints these steps as one line of prose
 * with semicolons; see content/source/foundation.pdf-extract.json). The PDF text
 * itself is kept unchanged in the "For Teachers" session plan.
 *
 * Every example is run by tests/python/code-examples.test.ts.
 */
import type { CodeExample } from '../src/courses/types';

const py = (title: string, code: string, opts: { sampleInputs?: string[]; note?: string; gui?: boolean } = {}): CodeExample => ({
  title,
  language: 'python',
  code: code.replace(/^\n/, ''),
  ...opts,
});

export const CODE_EXAMPLES: Record<string, CodeExample[]> = {
  'foundation/week-03': [py('Hello World in Python', `print('Hello World')\n`)],
  'foundation/week-04': [py('From code to output', `# 1. You write the code\n# 2. Python translates it\n# 3. The computer runs it\n# 4. The output appears below\nprint('Welcome to coding!')\n`)],
  'foundation/week-05': [py('Your first line of Python', `print("Hello, I am a coder!")\n`)],
  'foundation/week-06': [
    py(
      'A greeting program',
      `
name = input('What is your name? ')
age = input('How old are you? ')
print('Hello ' + name + '! You are ' + age + ' years old.')
`,
      { sampleInputs: ['Ana', '11'] },
    ),
  ],
  'foundation/week-07': [
    py(
      'What type is it?',
      `
age = 11
print(type(age))

price = 9.99
print(type(price))

is_fun = True
print(type(is_fun))
`,
    ),
  ],
  'foundation/week-08': [
    py(
      'Comments explain your code',
      `
# Ask the user for their name
name = input('Name: ')

# Store the age as a number
age = int(input('Age: '))

print(name, 'is', age)
`,
      { sampleInputs: ['Ana', '11'], note: 'Lines that start with # are comments. Python skips them, so they never appear in the output.' },
    ),
  ],
  'foundation/week-09': [
    py(
      'A list and a dictionary',
      `
students = ['Ana', 'Ravi', 'Lee']
print(students[0])

info = {'name': 'Ana', 'age': 11}
print(info['age'])
`,
    ),
  ],
  'foundation/week-10': [
    py(
      'A list and an array',
      `
import array

mixed_list = [1, 'two', 3.0, True]
print(mixed_list)

nums = array.array('i', [1, 2, 3])
print(nums)
`,
    ),
  ],
  'foundation/week-11': [
    py(
      'Math Magic calculator',
      `
a, b = 10, 3
print(a + b, a - b, a * b)
print(a / b, a % b, a ** b)
`,
    ),
  ],
  'foundation/week-12': [
    py(
      'What happens first?',
      `
print(2 + 3 * 4)
print((2 + 3) * 4)
`,
    ),
  ],
  'foundation/week-13': [
    py(
      'The broken version (press Run to see the error)',
      `
age = input('Age: ')         # input() always gives text
print('Next year:', age + 1)  # text + number causes a TypeError
`,
      { sampleInputs: ['11'], note: 'This one is meant to stop with an error. Read the message, then try the fixed version below.' },
    ),
    py(
      'The fixed version',
      `
age = int(input('Age: '))     # int() turns the text into a number
print('Next year:', age + 1)
`,
      { sampleInputs: ['11'] },
    ),
  ],
  'foundation/week-14': [
    py(
      'Can I ride the rollercoaster?',
      `
height, age = 140, 11
can_ride = height >= 120 and age >= 8
print(can_ride)
`,
    ),
  ],
  'foundation/week-15': [
    py(
      'Grading program',
      `
score = 85

if score >= 90:
    print('A')
elif score >= 75:
    print('B')
else:
    print('C or below')
`,
    ),
  ],
  'foundation/week-19': [
    py(
      'Name Slicer',
      `
full_name = 'Ana Maria Lopez'
first = full_name.split()[0]
print(first)
print(full_name[0:3])
print(full_name.replace('Maria', 'M.'))
`,
    ),
  ],
  'foundation/week-20': [
    py(
      'Password Strength Hint',
      `
password = input('Enter a password: ')
length = len(password)
print('Your password has {} characters'.format(length))
`,
      { sampleInputs: ['sunflower'] },
    ),
  ],
  'foundation/week-21': [
    py(
      'A reusable greet() function',
      `
def greet():
    print('Welcome to Python class!')

greet()
greet()  # call it again
`,
    ),
  ],
  'foundation/week-22': [
    py(
      'Built-ins working together',
      `
sentence = input('Type a sentence: ')
print('Length:', len(sentence))
print('Type:', type(sentence))
`,
      { sampleInputs: ['I love coding in Python'] },
    ),
  ],
  'foundation/week-23': [
    py(
      'greet() with an argument',
      `
def greet(name):
    print('Welcome, ' + name + '!')

greet('Ana')
greet('Ravi')
`,
    ),
  ],
  'foundation/week-24': [
    py(
      'Print or return?',
      `
def add_print(a, b):
    print(a + b)

def add_return(a, b):
    return a + b

add_print(2, 3)

result = add_return(2, 3)
print(result * 10)
`,
    ),
  ],
  'foundation/week-33': [py('Your first .py file', `print('Hello from VS Code!')\n`, { note: 'Run it here first, then press ⬇ Download .py in Python Lab to get a real first_program.py file.' })],
  'foundation/week-34': [
    py(
      'Magic 8-Ball',
      `
import random

answers = ['Yes', 'No', 'Maybe', 'Ask again']
print(random.choice(answers))
`,
    ),
  ],
  'foundation/week-36': [
    py(
      'A Pet class',
      `
class Pet:
    def __init__(self, name, sound):
        self.name = name
        self.sound = sound

    def make_sound(self):
        print(self.name + ' says ' + self.sound)


dog = Pet('Rex', 'Woof')
dog.make_sound()

cat = Pet('Misty', 'Meow')
cat.make_sound()
`,
    ),
  ],
  'foundation/week-41': [
    py(
      'Area of a circle',
      `
import math

def circle_area(radius):
    return math.pi * radius ** 2

print(circle_area(5))
`,
    ),
  ],
  'foundation/week-49': [
    py(
      'My first window',
      `
import tkinter as tk

window = tk.Tk()
window.title('My First Window')
window.mainloop()
`,
      { gui: true },
    ),
  ],
  'foundation/week-50': [
    py(
      'A label, an entry and a button',
      `
import tkinter as tk

window = tk.Tk()
window.title('Sign up')

label = tk.Label(window, text='Enter your name:')
label.pack()

entry = tk.Entry(window)
entry.pack()

button = tk.Button(window, text='Submit')
button.pack()

window.mainloop()
`,
      { gui: true },
    ),
  ],
  'foundation/week-51': [
    py(
      'Make the button work',
      `
import tkinter as tk

window = tk.Tk()
window.title('Sign up')

tk.Label(window, text='Enter your name:').pack()
entry = tk.Entry(window)
entry.pack()

result_label = tk.Label(window, text='')

def on_submit():
    name = entry.get()
    result_label.config(text='Welcome, ' + name + '!')

button = tk.Button(window, text='Submit', command=on_submit)
button.pack()
result_label.pack()

window.mainloop()
`,
      { gui: true },
    ),
  ],
  'foundation/week-56': [
    py(
      'A bar chart on a Canvas',
      `
import tkinter as tk

data = [120, 80, 150, 60]  # favourite fruit votes

window = tk.Tk()
window.title('Fruit votes')
canvas = tk.Canvas(window, width=300, height=200)
canvas.pack()

for i, value in enumerate(data):
    canvas.create_rectangle(i * 60, 200 - value, i * 60 + 40, 200, fill='blue')

window.mainloop()
`,
      { gui: true },
    ),
  ],
  'advanced/week-01': [
    py(
      'The mutable-default trap',
      `
def add_bad(item, basket=[]):
    basket.append(item)
    return basket

print(add_bad('apple'))
print(add_bad('pear'))    # the same list again!


def add_good(item, basket=None):
    if basket is None:
        basket = []        # a new list on every call
    basket.append(item)
    return basket

print(add_good('apple'))
print(add_good('pear'))
`,
    ),
  ],
};
