import type { BinaryActivity, ChecklistActivity, PlannerActivity } from '../../src/activities/types';
import type { FoundationLessonContent } from '../../src/courses/types';
import { bug, fill, match, mc, order, q, quiz, sort, tf } from '../helpers';
import { COLAB_ADAPTATION, py } from './shared';

/** Grade 1: Digital Explorer + Math Thinking (Weeks 1–16). Source: Foundation_Program_Presentation.pdf pages 8–24. */

const binary = (title: string, prompt: string, targets: BinaryActivity['targets']): BinaryActivity => ({ type: 'binary', title, prompt, targets });
const checklist = (title: string, prompt: string, items: string[]): ChecklistActivity => ({ type: 'checklist', title, prompt, items });
const planner = (title: string, prompt: string, fields: PlannerActivity['fields']): PlannerActivity => ({ type: 'planner', title, prompt, fields });

export const lessons: FoundationLessonContent[] = [
  {
    week: 1,
    platform: 'computer-basics',
    activityLabel: 'Sort hardware vs software + order the I→P→O cycle',
    hook: 'You use computers every day: phones, game consoles, even smart TVs. Today you find out what is really inside one and how it “thinks”.',
    explain: [
      'A computer is a machine that follows instructions. It cannot decide anything by itself: people write the instructions.',
      'Hardware is the parts you can touch: the CPU (the “brain”), monitor, keyboard, mouse and memory.',
      'Software is the programs and instructions that run on the hardware: games, a web browser, a calculator app.',
      'Every computer works in a cycle: Input (you give it data) → Process (the CPU works on it) → Output (it shows you the result).',
    ],
    vocab: {
      Computer: 'A machine that follows instructions to work with data.',
      Hardware: 'The physical parts of a computer that you can touch.',
      Software: 'Programs and instructions that run on the hardware.',
      CPU: 'Central Processing Unit: the part that carries out instructions.',
      Input: 'Data going into the computer (keyboard, mouse, microphone).',
      Output: 'Results coming out of the computer (screen, speakers, printer).',
    },
    handsOn: {
      intro: 'Class sorting game: is each item hardware or software?',
      activity: sort('Hardware or software?', 'Put each item in the right group.', ['Hardware', 'Software'], [
        ['Keyboard', 0],
        ['Web browser', 1],
        ['CPU chip', 0],
        ['Calculator app', 1],
        ['Monitor', 0],
        ['Minecraft', 1],
        ['Mouse', 0],
        ['Operating system (Windows, macOS)', 1, 'The operating system is a program, so it is software.'],
        ['Printer', 0],
        ['Video player', 1],
      ]),
    },
    challenge: {
      criteria: ['5 hardware items and 5 software items found at home.', 'Each item labelled I (input), P (process) or O (output) where it fits.', 'One sentence explaining the difference between hardware and software.'],
      activity: order('Input → Process → Output', 'Put the steps of opening a video game in order.', [
        'You press the game icon (input)',
        'The CPU loads the game’s instructions (process)',
        'The game’s start screen appears (output)',
      ]),
    },
    debug: {
      intro: 'A classmate made this list. One item is in the wrong group.',
      activity: bug('Wrong group', 'Which line is wrong?', ['Hardware: keyboard', 'Hardware: monitor', 'Hardware: web browser', 'Software: calculator app'], 2, ['Software: web browser', 'Input: web browser', 'Hardware: browser chip'], 'A web browser is a program you install, so it is software, not hardware.'),
    },
    check: quiz([
      q('Which is hardware?', ['Mouse', 'A game app', 'A website'], 0),
      q('What does the CPU do?', ['Carries out instructions (processing)', 'Shows pictures', 'Stores the internet'], 0),
      q('Typing 4 + 4 on a calculator and seeing 8 is…', ['input → process → output', 'output → input → process', 'only output'], 0),
    ]),
    extension: 'Think-Pair-Share: is the internet hardware or software? (Hint: it is both: cables and computers, plus the programs that send data.)',
    expected:
      'A sorted list of 10 things from your home (5 hardware and 5 software), each labelled I (input), P (process) or O (output) where it fits, plus the Input → Process → Output steps for opening a video game in the right order.',
  },
  {
    week: 2,
    platform: 'computer-basics',
    activityLabel: 'Binary bits builder + binary letter matching',
    hook: 'Computers only understand two things: ON and OFF. So how can they store your name, a photo or a song? With binary!',
    explain: [
      'A bit is the smallest piece of data: it is either 0 (off) or 1 (on).',
      'A byte is 8 bits together. One byte can store a number from 0 to 255, or one letter.',
      'Each bit has a place value: 128, 64, 32, 16, 8, 4, 2, 1. Add up the places that are ON to get the number.',
      'Letters have numbers too (the ASCII code): A = 65 = 01000001 and I = 73 = 01001001. So “AI” is 01000001 01001001.',
    ],
    vocab: {
      Bit: 'A single 0 or 1: the smallest unit of data.',
      Byte: 'A group of 8 bits.',
      Binary: 'A number system that uses only 0 and 1.',
      ASCII: 'A code that gives every letter and symbol a number.',
      Circuit: 'A path for electricity that can be ON or OFF.',
    },
    handsOn: {
      intro: 'Switch bits on and off to build each number. Watch the letter appear when you reach an ASCII code!',
      activity: binary('Bit switcher', 'Press the bits to make each target number.', [
        { value: 5 },
        { value: 8 },
        { value: 65, label: '65 (the letter A)' },
        { value: 73, label: '73 (the letter I)' },
        { value: 255, label: '255 (all bits on)' },
      ]),
    },
    challenge: {
      criteria: ['Your full first name written in binary, one byte per letter.', 'Uppercase first letter, lowercase for the rest (they have different codes).', 'Checked by decoding it back to letters.'],
      activity: match('Decode the letters', 'Match each byte to its letter.', [
        ['01000001', 'A'],
        ['01000010', 'B'],
        ['01000011', 'C'],
        ['01001001', 'I'],
        ['01001110', 'N'],
      ], 'Byte', 'Letter'),
    },
    debug: {
      intro: 'This class chant counts in binary, but one line is wrong.',
      activity: bug('Binary counting', 'Which line is wrong?', ['0 = 0000', '1 = 0001', '2 = 0010', '3 = 0100', '4 = 0100'], 3, ['3 = 0011', '3 = 0003', '3 = 1100'], '3 is 2 + 1, so the 2s bit and the 1s bit are on: 0011. 0100 is 4.'),
    },
    check: quiz([
      q('How many bits are in one byte?', ['8', '2', '10'], 0),
      q('What is binary 0110 in decimal?', ['6', '110', '3'], 0, '4 + 2 = 6.'),
      q('Why do computers use binary?', ['Circuits are either ON or OFF', 'Because 2 is a lucky number', 'Binary is faster to type'], 0),
    ]),
    extension: 'Count from 0 to 15 in binary with four fingers (thumb = 8, index = 4, middle = 2, ring = 1).',
  },
  {
    week: 3,
    platform: 'computer-basics',
    activityLabel: 'Match languages to their uses + compare Hello World snippets',
    hook: 'Why do programmers have so many languages? Because a website, a phone app and a game need different tools, just like a chef uses different knives.',
    explain: [
      'A programming language is how humans write instructions for computers.',
      'Languages translate human logic into code a machine can run. Some are text (Python), some are blocks (Scratch).',
      'Different languages are good at different jobs: HTML builds web pages, JavaScript makes them interactive, C# and C++ power many games, Python is great for data, AI and learning.',
      'In this program you will use Python, a language that is easy to read and used by real scientists and companies.',
    ],
    vocab: {
      'Programming language': 'A set of words and rules for writing instructions a computer can follow.',
      Code: 'Instructions written in a programming language.',
      Pseudocode: 'Plain-language steps that look like code but are for humans.',
      Python: 'The text programming language used in this program.',
    },
    handsOn: {
      intro: 'Match each language to what it is often used for.',
      activity: match('Languages and jobs', 'Match each language with a common use.', [
        ['Python', 'Data, AI and science programs'],
        ['HTML', 'The structure of web pages'],
        ['JavaScript', 'Interactive websites'],
        ['Scratch', 'Learning with blocks'],
        ['Swift', 'iPhone apps'],
      ], 'Language', 'Used for'),
    },
    environment: py(
      'fp-03-hello-world.py',
      `# Week 3: Hello World in Python
# The same idea as the block and pseudocode versions:
#   Scratch:     say [Hello World]
#   Pseudocode:  DISPLAY "Hello World"
print("Hello World")

# YOUR TURN: print "Hello" in another language you know, e.g. "Hola Mundo".
`,
      `# Week 3 solution idea
print("Hello World")
print("Hola Mundo")
print("Bonjour le monde")
`,
      'Hello World appears in the output, then your own greeting.',
    ),
    challenge: {
      criteria: ['3 programming languages named.', 'One thing each language is used for.', 'Bonus: one app or game you use and a guess at what powers it.'],
    },
    debug: {
      intro: 'Which Hello World line is NOT valid Python?',
      activity: bug('Not Python', 'Find the line that would not run in Python.', ['print("Hello World")', "print('Hello World')", 'say [Hello World]'], 2, ['print("Hello World")', 'Print "Hello World"', 'echo Hello World'], '“say [Hello World]” is a Scratch block written as text. Python uses print("…").', true),
    },
    check: quiz([
      q('What is a programming language?', ['A way for humans to give instructions to computers', 'A type of keyboard', 'A computer virus'], 0),
      q('Which language will this program use?', ['Python', 'HTML', 'Swift'], 0),
      q('Why do many languages exist?', ['Different jobs need different tools', 'Computers get bored', 'Only one works at a time'], 0),
    ]),
    extension: 'Ask an adult which programs they use at work and look up one language behind it.',
  },
  {
    week: 4,
    platform: 'computer-basics',
    activityLabel: 'Order the code journey + first print() in Python Lab',
    hook: 'When you press Run, your code goes on a journey in a fraction of a second. Today you follow it step by step.',
    explain: [
      'Write: a programmer writes source code, like print("Welcome to coding!").',
      'Translate: Python’s interpreter reads the code and turns it into instructions the processor understands.',
      'Execute: the CPU carries out those instructions.',
      'Output: the result appears on the screen.',
    ],
    vocab: {
      'Source code': 'The code a programmer writes.',
      Interpreter: 'A program that reads code and runs it line by line.',
      Execute: 'Carry out instructions.',
      Output: 'The result a program shows.',
    },
    handsOn: {
      intro: 'Put the journey cards in order.',
      activity: order('From code to output', 'Arrange the four stages.', ['Write the source code', 'The interpreter translates it', 'The processor executes it', 'The output appears on screen']),
    },
    environment: py(
      'fp-04-code-journey.py',
      `# Week 4: The full journey from code to output
# 1. WRITE: you are reading the source code right now.
# 2. TRANSLATE + 3. EXECUTE: happen when you press Run.
# 4. OUTPUT: look below the editor!
print("Welcome to coding!")

# YOUR TURN: add a second print() that shows your name.
`,
      `print("Welcome to coding!")
print("My name is Ana and I just ran Python!")
`,
      'Welcome to coding! appears on screen.',
    ),
    challenge: {
      criteria: ['A 4-step diagram: Write → Translate → Execute → Output.', 'Each step has one sentence explaining it.', 'An example line of code shown at the Write step.'],
    },
    debug: {
      intro: 'This journey is in the wrong order. Which line is out of place?',
      activity: bug('Mixed-up journey', 'Which step is in the wrong place?', ['1. Write the code', '2. See the output', '3. Translate the code', '4. Execute the instructions'], 1, ['2. Translate the code', '2. Write the code again', '2. Turn off the computer'], 'The output can only appear after the code has been translated and executed, so it must be last.'),
    },
    check: quiz([
      q('What does the interpreter do?', ['Translates code so the computer can run it', 'Draws the screen', 'Types the code for you'], 0),
      q('Recap: a byte has…', ['8 bits', '4 bits', '16 bits'], 0),
      q('Recap: a keyboard is…', ['hardware', 'software', 'a programming language'], 0),
    ]),
    extension: 'Role-play the journey with three friends: programmer, computer and screen.',
  },
  {
    week: 5,
    platform: 'python',
    activityLabel: 'Python Lab (Colab-style cells) + find the missing quote',
    adaptation: COLAB_ADAPTATION,
    hook: 'Today you write and run real Python. No install and no account needed: you use the Python Lab on this page.',
    explain: [
      'Python is beginner-friendly: it reads almost like English and is used by NASA, Google and game studios.',
      'The editor in the Python Lab is where you type code. Press the green ▶ Run button and the result appears in the Output box.',
      'print("…") shows a message. The text must be inside quotation marks.',
      'If you forget a quotation mark, Python shows a SyntaxError. Errors are normal: they are clues!',
    ],
    vocab: {
      print: 'A Python command that shows a message.',
      String: 'Text inside quotation marks, like "Hello".',
      Editor: 'The box in the Python Lab where you type your code.',
      SyntaxError: 'An error that means the code is not written correctly.',
    },
    handsOn: {
      intro: 'Change the message to your own name, run two print() lines, then remove a quote on purpose to see the error.',
      activity: fill('Finish the print lines', 'Choose the correct line for each gap.', ['print("Hello, I am a coder!")', null, null], ['print("My name is Ana")', 'print("I like football")'], ['print(My name is Ana)', 'Print("I like football")'], true),
    },
    environment: py(
      'fp-05-first-python.py',
      `# Week 5: My first Python program
print("Hello, I am a coder!")

# YOUR TURN: write 3 print() lines introducing yourself:
# your name, your age and your favourite hobby.
`,
      `print("Hello, I am a coder!")
print("My name is Ana.")
print("I am 11 years old.")
print("My favourite hobby is drawing.")
`,
      'Hello, I am a coder! appears directly below the code.',
    ),
    challenge: {
      criteria: ['3 print() statements: name, age and favourite hobby.', 'Every message is inside matching quotation marks.', 'The program runs without errors.'],
    },
    debug: {
      intro: 'This program stops with a SyntaxError. Find the line.',
      activity: bug('Missing quote', 'Which line causes the error?', ['print("Hello!")', 'print("I am 11)', 'print("Bye!")'], 1, ['print("I am 11")', 'print(I am 11)', 'print("I am 11"))'], 'The text "I am 11 has an opening quote but no closing quote, so Python cannot tell where the string ends.', true),
    },
    check: quiz([
      q('Which line prints correctly?', ['print("Hi")', 'print(Hi)', 'Print "Hi"'], 0),
      q('Where does the output of your program appear?', ['In the Output box of the Python Lab', 'In your email', 'On the keyboard'], 0),
      q('An error message means…', ['Something needs fixing: read it for clues', 'The computer is broken', 'You must start again'], 0),
    ]),
    extension: 'Print a small picture made of symbols, e.g. print("( ^_^ )") or a row of stars with print("* * * * *").',
  },
  {
    week: 6,
    platform: 'python',
    activityLabel: 'Python Lab with input() + code prediction + find the error',
    hook: 'Programs get exciting when they talk back. Today your program asks questions and answers with YOUR words.',
    explain: [
      'A variable stores a value under a name: name = "Ana". Use the name later to get the value back.',
      'input("question") shows a question, waits for the user to type and press Enter, and gives back what they typed.',
      'print() can show several things separated by commas: print("Hello", name).',
      'Give variables clear, descriptive names like favourite_food, not x.',
    ],
    vocab: {
      Variable: 'A named box that stores a value.',
      'input()': 'Asks the user a question and returns their answer as text.',
      'print()': 'Shows output on the screen.',
      Assignment: 'Storing a value in a variable with =.',
    },
    guided: {
      intro: 'Build the greeting program together.',
      steps: ['name = input("What is your name? ")', 'age = input("How old are you? ")', 'print("Hello " + name + "! You are " + age + " years old.")', 'Run it: type your answers in the box under the output and press Enter.'],
    },
    handsOn: {
      intro: 'Predict what the program prints when the user types Mia and 10.',
      activity: mc('Code prediction', 'What is printed?', [
        q('What does this print if the user types Mia?', ['Hi Mia', 'Hi name', 'Mia Hi'], 0, 'name holds "Mia", so "Hi " + name gives "Hi Mia".', ['name = input("Name? ")', 'print("Hi " + name)']),
        q('What does this print if the user types 10?', ['You are 10', 'You are age', 'Error'], 0, undefined, ['age = input("Age? ")', 'print("You are", age)']),
      ]),
    },
    environment: py(
      'fp-06-about-me.py',
      `# Week 6: Greeting program with input()
name = input("What is your name? ")
age = input("How old are you? ")
print("Hello " + name + "! You are " + age + " years old.")

# YOUR TURN: make it an 'About Me' program with 3 questions:
# name, favourite food and favourite game. Then add favourite colour.
`,
      `# Week 6 solution: About Me
name = input("What is your name? ")
food = input("What is your favourite food? ")
game = input("What is your favourite game? ")
colour = input("What is your favourite colour? ")
print("Hello " + name + "!")
print("You like eating " + food + " and playing " + game + ".")
print(colour + " is a great colour.")
`,
      'Hello Ana! You are 11 years old. (with your own answers)',
      { sampleInputs: ['Ana', '11', 'Minecraft', 'blue'] },
    ),
    challenge: {
      criteria: ['Asks 3 questions with input(): name, favourite food, favourite game.', 'Stores each answer in a clearly named variable.', 'Prints a message that uses all 3 answers.'],
    },
    debug: {
      intro: 'This version crashes with a NameError. Which line is broken?',
      activity: bug('Missing variable', 'Find the broken line.', ['name = input("Name? ")', 'food = input("Food? ")', 'print("Hi " + name + ", you like " + fod)'], 2, ['print("Hi " + name + ", you like " + food)', 'print("Hi " + name + ", you like fod")', 'print(Hi name food)'], 'The variable is called food. Python does not know a variable called fod, so it raises a NameError.', true),
    },
    check: quiz([
      q('What does input() give back?', ['What the user typed, as text', 'A random number', 'Nothing'], 0),
      q('Which is the best variable name?', ['favourite_game', 'x', 'thing2'], 0),
      q('In name = "Ana", what is name?', ['A variable', 'A string', 'An error'], 0),
    ]),
    extension: 'Ask a partner to run your program and predict its output before they press Enter.',
  },
  {
    week: 7,
    platform: 'python',
    activityLabel: 'Sort values by data type + spot invalid identifiers',
    hook: 'Is 7 the same as "7"? Not to Python! Today you discover data types: the kinds of values Python works with.',
    explain: [
      'int is a whole number (11), float is a decimal (3.5), str is text ("cat") and bool is True or False.',
      'type(value) tells you the data type, e.g. type(3.5) shows <class \'float\'>.',
      'Keywords are words Python already uses, like if, for, True and def. You cannot use them as names.',
      'Identifiers are the names you choose: no spaces, cannot start with a digit, and Age and age are different (case-sensitive).',
    ],
    vocab: {
      int: 'A whole number, like 7 or -3.',
      float: 'A number with a decimal point, like 2.5.',
      str: 'Text (a string), written in quotes.',
      bool: 'A True or False value.',
      Keyword: 'A word reserved by Python, like if or for.',
      Identifier: 'A name you choose for a variable or function.',
    },
    handsOn: {
      intro: 'Guess the data type: sort each value.',
      activity: sort('Guess the data type', 'Sort each value into its type.', ['int', 'float', 'str', 'bool'], [
        ['42', 0],
        ['3.14', 1],
        ['"hello"', 2],
        ['True', 3],
        ['-7', 0],
        ['"42"', 2, 'Quotes make it text, even if it looks like a number.'],
        ['0.5', 1],
        ['False', 3],
      ]),
    },
    environment: py(
      'fp-07-data-types.py',
      `# Week 7: Investigate data types with type()
age = 11
height = 1.45
name = "Ana"
likes_python = True

print(age, type(age))
print(height, type(height))
print(name, type(name))
print(likes_python, type(likes_python))

# YOUR TURN: make 4 variables (int, float, str, bool) about your pet
# or favourite animal and print each one with its type().
`,
      `# Week 7 solution: my favourite animal
legs = 4
weight_kg = 5.5
animal = "cat"
is_sleepy = True
print(legs, type(legs))
print(weight_kg, type(weight_kg))
print(animal, type(animal))
print(is_sleepy, type(is_sleepy))
`,
      "<class 'int'>, <class 'float'>, <class 'str'>, <class 'bool'>: Python labels each type.",
    ),
    challenge: {
      criteria: ['4 variables: one int, one float, one str and one bool.', 'Each printed with its type().', 'All identifiers follow the naming rules.'],
      activity: sort('Valid or invalid name?', 'Which identifiers are allowed?', ['Valid', 'Invalid'], [
        ['pet_name', 0],
        ['2nd_place', 1, 'Names cannot start with a digit.'],
        ['my score', 1, 'Names cannot contain spaces.'],
        ['score2', 0],
        ['for', 1, 'for is a keyword.'],
        ['_secret', 0],
      ]),
    },
    debug: {
      intro: 'One line will not run. Which one?',
      activity: bug('Bad identifier', 'Find the line with an invalid variable name.', ['pet = "dog"', 'pet age = 3', 'is_happy = True'], 1, ['pet_age = 3', 'pet-age = 3', '3 = pet_age'], 'Variable names cannot contain spaces. Use an underscore: pet_age.', true),
    },
    check: quiz([
      q('What type is 3.0?', ['float', 'int', 'str'], 0),
      q('What type is "False"?', ['str', 'bool', 'int'], 0, 'It is in quotes, so it is text.'),
      q('Which is a Python keyword?', ['if', 'name', 'score'], 0),
    ]),
    extension: 'Try type(7 / 2) and type(7 // 2). Why are they different?',
  },
  {
    week: 8,
    platform: 'python',
    activityLabel: 'Python Lab (comments) + memory boxes matching',
    hook: 'Professional programmers leave notes in their code for teammates and for their future selves. Today you learn how, and peek inside the computer’s memory.',
    explain: [
      'A comment starts with #. Python ignores it completely: it is a note for humans.',
      'Good comments explain what a part of the code does or why it is there.',
      'When you write name = "Ana", Python stores "Ana" in memory and the name points to it, like a label on a box.',
      'If you change a variable, the label now points to the new value.',
    ],
    vocab: {
      Comment: 'A note in code that starts with # and is ignored by Python.',
      Memory: 'Where the computer keeps values while a program runs.',
      Readability: 'How easy code is for people to understand.',
      Reassign: 'Give a variable a new value.',
    },
    handsOn: {
      intro: 'Draw memory boxes: after these lines run, what value does each name point to?',
      activity: match('Memory boxes', 'Code: a = 5, b = a, a = 9, c = "hi". Match each name with its final value.', [
        ['a', '9'],
        ['b', '5'],
        ['c', '"hi"'],
      ], 'Name', 'Value'),
    },
    environment: py(
      'fp-08-comments-memory.py',
      `# Week 8: Comments and memory
# This program greets the user (comments are notes for humans).

name = input("What is your name? ")   # store the answer in memory, labelled 'name'
print("Hello", name)                  # read the value back from memory

score = 5          # score points to 5
score = score + 1  # now score points to a new value: 6
print("Score:", score)

# YOUR TURN: add a comment to every line of your Week 6 About Me program.
`,
      `# Week 8 solution: my About Me program, fully commented
name = input("What is your name? ")            # ask for the user's name
food = input("What is your favourite food? ")  # ask for their favourite food
print("Hello " + name + "!")                   # greet them by name
print("Enjoy your " + food + "!")              # use the second answer
`,
      'The values print normally. The comments stay invisible in the output.',
      { sampleInputs: ['Ana', 'pizza'] },
    ),
    challenge: {
      criteria: ['Your Week 6 About Me program with a comment on every line.', 'Comments in your own words.', 'The program still runs exactly the same.'],
    },
    debug: {
      intro: 'This program prints a strange message. Why?',
      activity: bug('Forgotten #', 'Which line was meant to be a comment?', ['# Greeting program', 'print("Hello!")', 'This line says goodbye', 'print("Bye!")'], 2, ['# This line says goodbye', '"This line says goodbye"', 'print(This line says goodbye)'], 'Without # at the start, Python tries to run the sentence as code and stops with a SyntaxError.', true),
    },
    check: quiz([
      q('What does Python do with a comment?', ['Ignores it', 'Prints it', 'Deletes it'], 0),
      q('After x = 3 then x = 8, x is…', ['8', '3', '11'], 0),
      q('Why write comments?', ['To help people understand the code', 'To make the program faster', 'Python needs them to run'], 0),
    ]),
    extension: 'Remove all comments from a classmate’s program and ask: is it still easy to understand?',
  },
  {
    week: 9,
    platform: 'python',
    activityLabel: 'Python Lab (class roster) + match collection types',
    hook: 'One variable holds one value. But what about your whole class, or all your games? Python has four ways to keep many values together.',
    explain: [
      'A list is ordered and changeable: games = ["Minecraft", "Chess"]. games[0] is the first item.',
      'A tuple is ordered but cannot be changed: point = (4, 5). Good for things that should stay fixed.',
      'A set has no order and no duplicates: {"red", "blue", "red"} becomes {"red", "blue"}.',
      'A dictionary stores key-value pairs: student = {"name": "Ana", "age": 11}. student["age"] gives 11.',
    ],
    vocab: {
      List: 'An ordered, changeable collection: [ ]',
      Tuple: 'An ordered collection that cannot change: ( )',
      Set: 'An unordered collection with no duplicates: { }',
      Dictionary: 'Key-value pairs: {"key": value}',
      Index: 'The position of an item in a list, starting at 0.',
    },
    handsOn: {
      intro: 'Match each collection to its description.',
      activity: match('Four collections', 'Match the code to the collection type.', [
        ['["apple", "banana"]', 'List: ordered, changeable'],
        ['(4, 5)', 'Tuple: ordered, unchangeable'],
        ['{"red", "blue"}', 'Set: no duplicates'],
        ['{"name": "Ana"}', 'Dictionary: key-value pairs'],
      ], 'Code', 'Type'),
    },
    environment: py(
      'fp-09-collections.py',
      `# Week 9: Class roster with a list and a dictionary
roster = ["Ana", "Ravi", "Mia"]          # list: ordered and changeable
student = {"name": "Ana", "age": 11}     # dictionary: key -> value

print(roster[0])          # first item (index 0)
print(student["age"])     # look up a key

roster.append("Leo")      # lists can change
print(roster)

colours = {"red", "blue", "red"}   # set: duplicates disappear
print(len(colours))

coordinates = (4, 5)      # tuple: cannot change
print(coordinates)

# YOUR TURN: make one list, one tuple, one set and one dictionary about your
# favourite books, movies or games, and print each one.
`,
      `# Week 9 solution
games = ["Minecraft", "Chess", "Mario Kart"]
release = ("Minecraft", 2011)
genres = {"puzzle", "racing", "puzzle"}
me = {"name": "Ana", "age": 11, "hobby": "drawing"}
print(games)
print(release)
print(genres)
print(me)
print(me["hobby"])
`,
      'Ana, then 11: list indexing and dictionary key access.',
    ),
    challenge: {
      criteria: ['One list, one tuple, one set and one dictionary.', 'All about your favourite books, movies or games.', 'Each printed, plus one item read by index or key.'],
    },
    debug: {
      intro: 'This program crashes. Which line?',
      activity: bug('Changing a tuple', 'Find the line that causes a TypeError.', ['point = (4, 5)', 'print(point[0])', 'point[0] = 10'], 2, ['point = (10, 5)', 'point(0) = 10', 'point.append(10)'], 'Tuples cannot be changed. To “change” one, make a new tuple: point = (10, 5).', true),
    },
    check: quiz([
      q('What is fruits[1] if fruits = ["apple", "banana", "kiwi"]?', ['banana', 'apple', 'kiwi'], 0, 'Indexes start at 0.'),
      q('Which collection removes duplicates?', ['set', 'list', 'tuple'], 0),
      q('How do you get Ana from student = {"name": "Ana"}?', ['student["name"]', 'student[0]', 'student.Ana'], 0),
    ]),
    extension: 'Convert your games list to a set with set(games). What happens to duplicates?',
  },
  {
    week: 10,
    platform: 'python',
    activityLabel: 'Python Lab (list vs array) + sort into list or array',
    hook: 'A shopping bag can hold anything; an egg box only holds eggs. That is the difference between a list and an array.',
    explain: [
      'A Python list can mix data types: [1, "two", 3.0, True].',
      'An array (from the array module) holds only one type, e.g. array("i", [1, 2, 3]) holds integers only.',
      'Arrays use less memory for big sets of same-type numbers, like 10,000 temperature readings.',
      'Lists are more flexible and much more common in beginner projects.',
    ],
    vocab: {
      Array: 'A collection that holds values of one type only.',
      Module: 'A file of ready-made Python code you can import.',
      "Type code": 'A letter that tells an array what it stores, e.g. "i" for integers.',
      Flexible: 'Able to hold different kinds of values.',
    },
    handsOn: {
      intro: 'Better as a list or as an array?',
      activity: sort('List or array?', 'Sort each set of data.', ['Better as a list', 'Better as an array'], [
        ['A shopping list with items and prices', 0],
        ['1,000 daily temperatures', 1],
        ['Your name, age and hobbies', 0],
        ['Pixel brightness values 0–255', 1],
        ['Mixed quiz answers (text and numbers)', 0],
      ]),
    },
    environment: py(
      'fp-10-arrays.py',
      `# Week 10: Arrays vs lists
from array import array

mixed = [1, "two", 3.0, True]     # a list can mix types
numbers = array("i", [1, 2, 3])   # an array of integers only ("i")
print(mixed)
print(numbers)

numbers.append(4)                 # fine: 4 is an integer
print(numbers)

# Try it: remove the # on the next line and run. What error do you get?
# numbers.append("five")

# YOUR TURN: make an array of 5 temperatures (use "f" for decimals)
# and print the highest one with max().
`,
      `from array import array
temps = array("f", [21.5, 23.0, 19.5, 25.5, 22.0])
print(temps)
print("Highest:", max(temps))
`,
      "[1, 'two', 3.0, True] then array('i', [1, 2, 3]): the flexibility difference.",
    ),
    challenge: {
      criteria: ['3–4 sentences explaining the difference between a list and an array.', 'One example of each.', 'When you would choose each one.'],
    },
    debug: {
      intro: 'Which line causes a TypeError?',
      activity: bug('Wrong type in an array', 'Find the line.', ['from array import array', 'scores = array("i", [10, 20])', 'scores.append("thirty")'], 2, ['scores.append(30)', 'scores.append(thirty)', 'scores = scores + "30"'], 'An "i" array only stores integers. "thirty" is a string, so Python refuses it.', true),
    },
    check: quiz([
      q('Which can hold [1, "two", 3.0]?', ['A list', 'An integer array', 'Neither'], 0),
      q('Why use an array?', ['It saves memory for lots of same-type values', 'It can hold anything', 'It is the only way to store numbers'], 0),
      q('How do you get the array tool?', ['from array import array', 'import list', 'array = []'], 0),
    ]),
  },
  {
    week: 11,
    platform: 'python',
    activityLabel: 'Python Lab (Math Magic calculator) + predict a % 4',
    hook: 'Python is a super calculator. Today you build a Math Magic program that does six operations at once.',
    explain: [
      '+ adds, - subtracts, * multiplies and / divides. In Python, / always gives a decimal: 10 / 2 is 5.0.',
      '% (modulus) gives the remainder: 10 % 3 is 1. It tells you if a number is even (n % 2 == 0).',
      '** is power: 10 ** 3 is 1000.',
      'input() gives text, so wrap it in int() to do maths: a = int(input("First number: ")).',
    ],
    vocab: {
      Operator: 'A symbol that does a calculation, like + or *.',
      Modulus: 'The % operator: the remainder after division.',
      Exponent: 'The ** operator: raise to a power.',
      Expression: 'A combination of values and operators, like 3 + 4 * 2.',
    },
    handsOn: {
      intro: 'Predict the remainder.',
      activity: match('Remainders', 'Match each expression to its result.', [
        ['5 % 4', '1'],
        ['8 % 4', '0'],
        ['10 % 4', '2'],
        ['7 % 4', '3'],
      ], 'Expression', 'Result'),
    },
    environment: py(
      'fp-11-math-magic.py',
      `# Week 11: Math Magic calculator
a = 10
b = 3
print(a + b, a - b, a * b)
print(a / b, a % b, a ** b)

# Rectangle area with *
length = 6
width = 4
print("Area:", length * width)

# YOUR TURN: ask the user for two numbers with int(input(...))
# and print all six results.
`,
      `# Week 11 solution
a = int(input("First number: "))
b = int(input("Second number: "))
print("Add:", a + b)
print("Subtract:", a - b)
print("Multiply:", a * b)
print("Divide:", a / b)
print("Remainder:", a % b)
print("Power:", a ** b)
`,
      '13 7 30 then 3.333… 1 1000: all six operator results.',
      { sampleInputs: ['10', '3'] },
    ),
    challenge: {
      criteria: ['Takes two numbers from the user with int(input()).', 'Prints the result of all six operators.', 'Each result has a label, e.g. "Add: 13".'],
    },
    debug: {
      intro: 'The user types 4 and 5, but the program prints 45 instead of 9. Which line is the bug?',
      activity: bug('Text, not numbers', 'Find the bug.', ['a = input("First: ")', 'b = input("Second: ")', 'print(a + b)'], 0, ['a = int(input("First: "))', 'a = input(int("First: "))', 'a = "int"'], 'input() returns text, and "4" + "5" joins text to make "45". Convert with int() (and do the same for b).', true),
    },
    check: quiz([
      q('What is 9 % 2?', ['1', '4.5', '0'], 0),
      q('What is 2 ** 3?', ['8', '6', '5'], 0),
      q('What does 10 / 2 give in Python?', ['5.0', '5', '"5"'], 0),
    ]),
    extension: 'Coding relay: take turns adding one operator to a running expression and predict the result.',
  },
  {
    week: 12,
    platform: 'python',
    activityLabel: 'Predict-before-run precedence + fix the formula',
    hook: 'Is 2 + 3 * 4 equal to 20 or 14? Python always knows, because it follows strict rules.',
    explain: [
      'Order: Parentheses first, then Power (**), then Multiply/Divide (* / % //), then Add/Subtract (+ -).',
      'Operators on the same level run left to right: 10 - 4 - 3 is (10 - 4) - 3 = 3.',
      'Parentheses force a different order: (2 + 3) * 4 is 20, but 2 + 3 * 4 is 14.',
      'Forgetting the order is a very common bug in formulas, like averages.',
    ],
    vocab: {
      Precedence: 'The order Python uses to work out operators.',
      Parentheses: 'Round brackets ( ) that make a part run first.',
      'Left to right': 'How operators of the same level are worked out.',
      Average: 'Total divided by how many values there are.',
    },
    handsOn: {
      intro: 'Predict each answer before you run it.',
      activity: mc('Mystery expressions', 'Work out each value.', [
        q('2 + 3 * 4', ['14', '20', '24'], 0),
        q('(2 + 3) * 4', ['20', '14', '9'], 0),
        q('10 - 2 ** 2', ['6', '64', '16'], 0),
        q('20 / 2 * 5', ['50.0', '2.0', '10.0'], 0, 'Same level, so left to right: 20 / 2 = 10.0, then * 5.'),
      ]),
    },
    environment: py(
      'fp-12-precedence.py',
      `# Week 12: Operator precedence
print(2 + 3 * 4)       # multiply first -> 14
print((2 + 3) * 4)     # parentheses first -> 20

# A broken average: 80 + 90 + 70 / 3 divides only the 70!
wrong = 80 + 90 + 70 / 3
right = (80 + 90 + 70) / 3
print("Wrong average:", wrong)
print("Right average:", right)

# YOUR TURN: write 3 expressions that give WRONG results without
# parentheses, then print the corrected versions.
`,
      `print("Wrong:", 5 + 5 * 2, " Right:", (5 + 5) * 2)
print("Wrong:", 100 - 20 / 4, " Right:", (100 - 20) / 4)
print("Wrong:", 2 * 3 ** 2, " Right:", (2 * 3) ** 2)
`,
      '14 then 20: parentheses change the outcome.',
    ),
    challenge: {
      criteria: ['3 expressions that are wrong without parentheses.', 'The corrected version of each.', 'A comment explaining what Python did first.'],
    },
    debug: {
      intro: 'This program should print the average of three test scores (80), but prints 193.33. Which line is wrong?',
      activity: bug('Average bug', 'Find the line.', ['a = 70', 'b = 80', 'c = 90', 'average = a + b + c / 3', 'print(average)'], 3, ['average = (a + b + c) / 3', 'average = a + b + (c / 3)', 'average = a + b + c * 3'], 'Division happens before addition, so only c is divided. Parentheses make the total add up first.', true),
    },
    check: quiz([
      q('What runs first?', ['Parentheses', 'Addition', 'Subtraction'], 0),
      q('8 - 3 - 2 equals…', ['3', '7', '-3'], 0),
      q('Which gives 20?', ['(1 + 4) * 4', '1 + 4 * 4', '1 * 4 + 4'], 0),
    ]),
  },
  {
    week: 13,
    platform: 'python',
    activityLabel: 'Python Lab (fix the crash) + match error types',
    hook: 'Errors are not failures: they are clues. Today you become an error detective.',
    explain: [
      'A TypeError happens when you mix types that do not fit, like "11" + 1 (text plus a number).',
      'int("11") turns text into a whole number, float("2.5") into a decimal, and str(12) into text.',
      'A SyntaxError means the code is written wrongly: a missing bracket, quote or colon.',
      'Read the last line of the error message first: it says the error type and a hint.',
    ],
    vocab: {
      TypeError: 'Using a value of the wrong type for an operation.',
      SyntaxError: 'Code that breaks Python’s writing rules.',
      ValueError: 'The right type but an impossible value, like int("hello").',
      'Type conversion': 'Changing a value from one type to another with int(), float() or str().',
    },
    handsOn: {
      intro: 'Match each error message to its cause.',
      activity: match('Read the error', 'Match the error to what caused it.', [
        ['TypeError: can only concatenate str (not "int") to str', 'Joining text and a number with +'],
        ['SyntaxError: unterminated string literal', 'A missing closing quote'],
        ["ValueError: invalid literal for int() with base 10: 'ten'", 'int() of a word'],
        ["NameError: name 'scroe' is not defined", 'A misspelt variable name'],
      ], 'Error message', 'Cause'),
    },
    environment: py(
      'fp-13-fix-the-crash.py',
      `# Week 13: Type conversion fixes a crash
age = input("How old are you? ")

# The broken version (remove the # to see the TypeError):
# print("Next year you will be " + age + 1)

next_year = int(age) + 1                         # text -> number, then add
print("Next year you will be " + str(next_year)) # number -> text, then join

# YOUR TURN: convert "2.5" to a float, 7 to a str and "40" to an int,
# and print each with its type().
`,
      `age = input("How old are you? ")
print("Next year you will be", int(age) + 1)
print(float("2.5"), type(float("2.5")))
print(str(7), type(str(7)))
print(int("40"), type(int("40")))
`,
      'Next year you will be 12: the corrected version runs successfully.',
      { sampleInputs: ['11'] },
    ),
    challenge: {
      criteria: ['3 broken lines found and fixed.', 'Each error explained in your own words.', 'The error type named (TypeError, SyntaxError, …).'],
    },
    debug: {
      intro: 'Which line causes the TypeError?',
      activity: bug('Mixing types', 'Find the line.', ['score = 10', 'bonus = "5"', 'total = score + bonus', 'print(total)'], 2, ['total = score + int(bonus)', 'total = score + "bonus"', 'total = str(score + bonus)'], 'bonus is the text "5". Convert it with int(bonus) before adding.', true),
    },
    check: quiz([
      q('What does int("7") give?', ['7 (a number)', '"7" (text)', 'An error'], 0),
      q('Which line fixes print("Age: " + 11)?', ['print("Age: " + str(11))', 'print("Age: " + int(11))', 'print(Age: 11)'], 0),
      q('Which part of an error message should you read first?', ['The last line', 'The first word', 'None of it'], 0),
    ]),
  },
  {
    week: 14,
    platform: 'python',
    activityLabel: 'Python Lab (rollercoaster checker) + true or false conditions',
    hook: 'Can you ride the rollercoaster? Computers decide using conditions that are either True or False.',
    explain: [
      'Comparison operators give True or False: == (equal), != (not equal), >, <, >=, <=.',
      'and is True only if both sides are True. or is True if at least one side is True. not flips True and False.',
      'A ternary expression is a one-line if/else: status = "Pass" if score >= 40 else "Fail".',
      'Remember: = stores a value, == compares two values.',
    ],
    vocab: {
      Condition: 'An expression that is True or False.',
      'Comparison operator': '==, !=, >, <, >= or <=.',
      'Logical operator': 'and, or, not: they combine conditions.',
      Ternary: 'A one-line if/else expression.',
    },
    handsOn: {
      intro: 'height = 140, age = 11. Is each statement True or False?',
      activity: tf('True or False?', 'Decide each condition.', [
        ['height >= 120', true],
        ['age > 12', false],
        ['height >= 120 and age >= 10', true],
        ['age < 8 or height < 100', false],
        ['not (age == 11)', false, 'age == 11 is True, and not flips it to False.'],
      ]),
    },
    environment: py(
      'fp-14-rollercoaster.py',
      `# Week 14: Can I ride the rollercoaster?
height = 140   # cm
age = 11
can_ride = height >= 120 and age >= 10
print(can_ride)

score = 55
status = "Pass" if score >= 40 else "Fail"   # ternary operator
print(status)

# YOUR TURN: Reading Club eligibility.
# age >= 9 and books_read >= 5 -> print True or False.
# Test it with values that should give False too.
`,
      `age = 10
books_read = 6
print(age >= 9 and books_read >= 5)
books_read = 3
print(age >= 9 and books_read >= 5)
print(age >= 9 or books_read >= 5)
`,
      'True: both conditions are satisfied.',
    ),
    challenge: {
      criteria: ['Checks age >= 9 and books_read >= 5.', 'Prints True or False.', 'Tested once with values that give False.'],
    },
    debug: {
      intro: 'This line gives a SyntaxError. Which one?',
      activity: bug('= or ==?', 'Find the broken line.', ['age = 11', 'is_eleven = age = 11', 'print(is_eleven)'], 1, ['is_eleven = age == 11', 'is_eleven = (age = 11)', 'is_eleven == age == 11'], 'One = stores a value; two == compares. The comparison needs ==.', true),
    },
    check: quiz([
      q('What is 5 != 5?', ['False', 'True', '5'], 0),
      q('True and False gives…', ['False', 'True', 'Error'], 0),
      q('True or False gives…', ['True', 'False', 'Error'], 0),
    ]),
  },
  {
    week: 15,
    platform: 'python',
    activityLabel: 'Python Lab (grading program, match) + find the error',
    hook: 'Games, apps and websites make decisions all the time. Today your programs choose what to do with if, elif, else and match.',
    explain: [
      'if runs its indented block only when the condition is True. The line ends with a colon :',
      'elif checks another condition if the earlier ones were False. You can have many elifs.',
      'else runs when none of the conditions were True.',
      'match compares one value against several cases: case "sunny": … case _: (the default).',
    ],
    vocab: {
      if: 'Runs code only when a condition is True.',
      elif: 'Short for “else if”: checks another condition.',
      else: 'Runs when no condition was True.',
      match: 'Compares a value against several cases.',
      Indentation: 'The spaces at the start of a line that show which block it belongs to.',
    },
    handsOn: {
      intro: 'Put the grading program in the right order.',
      activity: order('Grading program', 'Arrange the lines (score = 85).', ['score = 85', 'if score >= 90:', '    print("A")', 'elif score >= 80:', '    print("B")', 'else:', '    print("C")']),
    },
    environment: py(
      'fp-15-decisions.py',
      `# Week 15: Making decisions
score = int(input("Enter a score (0-100): "))
if score >= 90:
    print("A")
elif score >= 80:
    print("B")
elif score >= 70:
    print("C")
else:
    print("Keep practising!")

# The same idea with match:
weather = input("Weather (sunny/rainy/snowy)? ")
match weather:
    case "sunny":
        print("Wear a hat and sunglasses.")
    case "rainy":
        print("Take an umbrella.")
    case _:
        print("Wear a comfy jacket.")

# YOUR TURN: build a Weather Outfit Picker with if/elif/else.
`,
      `weather = input("What is the weather like? ").lower()
if weather == "sunny":
    print("T-shirt, shorts and a hat!")
elif weather == "rainy":
    print("Raincoat and boots.")
elif weather == "snowy":
    print("Warm coat, gloves and a scarf.")
else:
    print("Jeans and a hoodie: ready for anything.")
`,
      'B: because 85 falls into the elif condition.',
      { sampleInputs: ['85', 'sunny'] },
    ),
    challenge: {
      criteria: ['A Weather Outfit Picker using if, elif and else.', 'At least 2 weather types plus a default suggestion.', 'Tested with every branch.'],
    },
    debug: {
      intro: 'This program gives an IndentationError. Which line?',
      activity: bug('Missing indent', 'Find the line.', ['score = 95', 'if score >= 90:', 'print("A")', 'else:', '    print("Not an A")'], 2, ['    print("A")', 'print("A"):', 'if print("A")'], 'The line after if … : must be indented to show it belongs to the if.', true),
    },
    check: quiz([
      q('When does else run?', ['When no condition was True', 'Always', 'Before if'], 0),
      q('With score = 75 and the grading program above, the output is…', ['C', 'B', 'A'], 0),
      q('In match, what does case _: mean?', ['Any other value (default)', 'An empty string', 'An error'], 0),
    ]),
    extension: 'Convert the grading logic into a match statement with case guards, e.g. case s if s >= 90:',
  },
  {
    week: 16,
    platform: 'python',
    activityLabel: 'Mini project: Math Problem Solver (plan, build, test, present)',
    hook: 'Project time! You choose a real maths problem and build a program that solves it.',
    explain: [
      'Pick one: an even/odd checker, a multiplication table generator or a number guessing helper.',
      'Plan on paper first: what input do you need? Which decisions (if) and repeats (loops) does it need?',
      'Build in small steps and run after each step.',
      'Test with at least 3 inputs, including an edge case like 0 or a negative number.',
    ],
    vocab: {
      Project: 'A bigger program that solves a real problem.',
      'Edge case': 'An unusual input that might break a program, like 0 or -1.',
      Loop: 'Code that repeats (for or while).',
      'Peer review': 'A classmate tests your work and gives feedback.',
    },
    handsOn: {
      intro: 'Plan your Math Problem Solver before you code.',
      activity: planner('Project plan', 'Fill in your plan.', [
        { label: 'Problem I will solve', hint: 'e.g. Is a number even or odd?' },
        { label: 'Inputs I need', hint: 'e.g. one whole number' },
        { label: 'Decisions and loops', hint: 'e.g. if n % 2 == 0 …', long: true },
        { label: 'My 3 test inputs (one edge case)', hint: 'e.g. 4, 7, 0' },
      ]),
    },
    environment: py(
      'fp-16-math-solver.py',
      `# Week 16: Math Problem Solver (starter with two tools)
print("Welcome to the Math Problem Solver!")
n = int(input("Enter a whole number: "))

# Tool 1: even or odd?
if n % 2 == 0:
    print(n, "is even")
else:
    print(n, "is odd")

# Tool 2: multiplication table
for i in range(1, 11):
    print(n, "x", i, "=", n * i)

# YOUR TURN: add a 'try again' loop, or a number guessing helper
# that says "higher" or "lower".
`,
      `# Week 16 solution idea: with a try-again loop
print("Welcome to the Math Problem Solver!")
again = "y"
while again == "y":
    n = int(input("Enter a whole number: "))
    if n == 0:
        print("0 is even (it divides by 2 with no remainder).")
    elif n % 2 == 0:
        print(n, "is even")
    else:
        print(n, "is odd")
    for i in range(1, 6):
        print(n, "x", i, "=", n * i)
    again = input("Try another number? (y/n) ").lower()
print("Goodbye!")
`,
      'A working program that solves your chosen maths problem for any number you type.',
      { sampleInputs: ['7', 'y', '0', 'n'] },
    ),
    challenge: {
      criteria: ['Solves one real maths problem.', 'Uses at least one decision (if) and one loop.', 'Tested with 3 inputs including an edge case.', 'Bonus: a welcome message or a try-again loop.'],
      activity: checklist('Test and present', 'Tick each step when done.', [
        'Ran it with a normal number',
        'Ran it with 0',
        'Ran it with a negative number',
        'Fixed any errors I found',
        'Showed it to a partner and explained one challenge',
        'Wrote down one compliment and one suggestion from my partner',
      ]),
    },
    debug: {
      intro: 'This even/odd checker says 7 is even. Which line is wrong?',
      activity: bug('Even or odd bug', 'Find the line.', ['n = 7', 'if n % 2 == 1:', '    print("even")', 'else:', '    print("odd")'], 2, ['    print("odd")', '    print(even)', '    print("7")'], 'n % 2 == 1 means the number is odd, so that branch must print "odd" (and the else should print "even").', true),
    },
    check: quiz([
      q('What is an edge case?', ['An unusual input like 0 or a negative number', 'The last line of code', 'A type of loop'], 0),
      q('Why plan on paper first?', ['To know the inputs, decisions and loops before coding', 'Because computers need paper', 'It is not useful'], 0),
      q('range(1, 11) gives…', ['1 to 10', '1 to 11', '0 to 10'], 0),
    ]),
    extension: 'Add a number guessing helper: the computer picks with random.randint(1, 20) and says higher or lower.',
  },
];
