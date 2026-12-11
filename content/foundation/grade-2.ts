import type { ChecklistActivity, EscapeRoomActivity, PlannerActivity, RubricActivity } from '../../src/activities/types';
import type { FoundationLessonContent } from '../../src/courses/types';
import { bug, fill, match, mc, order, q, quiz, sort, tf } from '../helpers';
import { py } from './shared';

/** Grade 2: Logic Builder + Applied Math (Weeks 17–32). Source: Foundation_Program_Presentation.pdf pages 25–41. */

const checklist = (title: string, prompt: string, items: string[]): ChecklistActivity => ({ type: 'checklist', title, prompt, items });
const planner = (title: string, prompt: string, fields: PlannerActivity['fields']): PlannerActivity => ({ type: 'planner', title, prompt, fields });

const RUBRIC_27: RubricActivity = {
  type: 'rubric',
  title: 'Mock assessment self-check (/20)',
  prompt: 'After the 5-part worksheet, score yourself honestly with the PDF rubric. Your instructor gives the real score.',
  criteria: [
    { label: 'Concepts understanding', max: 5, hint: 'Can I explain data types, operators, strings and functions?' },
    { label: 'Working code / no major errors', max: 8, hint: 'Do all 5 parts run and give the right output?' },
    { label: 'Correct use of functions', max: 4, hint: 'Did part 5 use an argument and return?' },
    { label: 'Clarity & comments', max: 3, hint: 'Clear names and helpful comments?' },
  ],
  bands: [
    { min: 16, label: 'Excellent' },
    { min: 12, label: 'Good' },
    { min: 0, label: 'Revisit 1:1 with your instructor' },
  ],
};

const ESCAPE_28: EscapeRoomActivity = {
  type: 'escape-room',
  title: 'Python Escape Room',
  prompt: 'Solve 4 progressive mini-puzzles to unlock the final message. Each lock opens with the output of the code.',
  stages: [
    { title: 'The data lock', clue: 'What does this print?', code: ['x = "3"', 'print(x * 2)'], options: ['33', '6', 'Error'], answer: 0, explain: 'x is text, and text * 2 repeats it: "33".' },
    { title: 'The slice lock', clue: 'What does this print?', code: ['word = "PYTHON"', 'print(word[1:4])'], options: ['YTH', 'PYT', 'YTHO'], answer: 0, explain: 'Slicing [1:4] takes indexes 1, 2 and 3: Y, T, H.' },
    { title: 'The loop lock', clue: 'What number is printed last?', code: ['total = 0', 'for i in range(1, 5):', '    total = total + i', 'print(total)'], options: ['10', '15', '4'], answer: 0, explain: '1 + 2 + 3 + 4 = 10 (range stops before 5).' },
    { title: 'The function lock', clue: 'What does this print?', code: ['def double(n):', '    return n * 2', '', 'print(double(double(3)))'], options: ['12', '6', '9'], answer: 0, explain: 'double(3) is 6, then double(6) is 12.' },
  ],
  finalMessage: 'YOU ARE A PYTHON PROBLEM SOLVER!',
};

export const lessons: FoundationLessonContent[] = [
  {
    week: 17,
    platform: 'revision',
    activityLabel: 'Grade 1 recap: data-type speed round + fix broken programs',
    hook: 'Welcome to Grade 2! Before new topics, let’s warm up everything you learned in Grade 1.',
    explain: [
      'Hardware is physical; software is programs. Computers follow Input → Process → Output.',
      'Variables store values. print() shows them and input() asks the user (input always gives text).',
      'Lists, tuples, sets and dictionaries keep many values together.',
      'Operators follow precedence: Parentheses, Power, Multiply/Divide, Add/Subtract.',
    ],
    vocab: {
      Recap: 'A quick review of what you already learned.',
      Variable: 'A named box that stores a value.',
      'Data type': 'The kind of value: int, float, str or bool.',
      Precedence: 'The order operators are worked out.',
    },
    handsOn: {
      intro: 'Speed round: identify the data type of each value.',
      activity: sort('Data type speed round', 'Sort fast!', ['int', 'float', 'str', 'bool'], [
        ['100', 0],
        ['"100"', 2],
        ['9.99', 1],
        ['True', 3],
        ['"True"', 2],
        ['-1', 0],
      ]),
    },
    environment: py(
      'fp-17-grade1-recap.py',
      `# Week 17: Grade 1 recap. Fix the 3 broken lines (they are commented out).
name = "Ana"
age = 11
print("Name:", name, "Age:", age)

# Broken 1: print("Next year: " + age + 1)
# Broken 2: games = ["Chess", "Lego" "Uno"]   (count the items!)
# Broken 3: print(2 + 3 * 4 == 20)             (should be True)

# YOUR TURN: fix each line, remove the #, and run.
# Then rebuild your About Me program from memory.
`,
      `name = "Ana"
age = 11
print("Next year: " + str(age + 1))
games = ["Chess", "Lego", "Uno"]
print(len(games))
print((2 + 3) * 4 == 20)
`,
      'All three fixed lines run: Next year: 12, then 3, then True.',
    ),
    challenge: {
      task: 'Write a program using at least 2 data types and 1 list, then calculate 3 precedence expressions by hand and check them in Python.',
      criteria: ['At least 2 data types and 1 list.', '3 precedence expressions worked out by hand first.', 'One sentence explaining what a variable is.'],
    },
    debug: {
      intro: 'Which line is broken?',
      activity: bug('Recap bug', 'Find the error.', ['fruits = ["apple", "kiwi"]', 'print(fruits[2])', 'print(len(fruits))'], 1, ['print(fruits[1])', 'print(fruits(2))', 'print(fruits[3])'], 'The list has 2 items with indexes 0 and 1. Index 2 does not exist, so Python raises an IndexError.', true),
    },
    check: quiz([
      q('What type does input() return?', ['str', 'int', 'bool'], 0),
      q('Which collection uses key-value pairs?', ['Dictionary', 'List', 'Tuple'], 0),
      q('What is 10 - 2 * 3?', ['4', '24', '6'], 0),
    ]),
  },
  {
    week: 18,
    platform: 'python',
    activityLabel: 'Python Lab (for and while loops) + trace the loop',
    hook: 'Why write print 100 times when a loop can do it for you? Today you become fluent with for and while loops.',
    explain: [
      'for repeats a set number of times: for i in range(1, 6): runs with i = 1, 2, 3, 4, 5.',
      'while repeats until its condition becomes False: while count > 0:',
      'break stops a loop early, continue skips to the next round, and pass does nothing (a placeholder).',
      'Common mistakes: an infinite loop (the condition never becomes False) and off-by-one errors (range(1, 10) stops at 9).',
    ],
    vocab: {
      'for loop': 'Repeats code for each item or number in a range.',
      'while loop': 'Repeats code while a condition is True.',
      break: 'Stops the loop immediately.',
      continue: 'Skips the rest of this round and goes to the next one.',
      'Infinite loop': 'A loop that never ends.',
      'Off-by-one': 'A loop that runs one time too many or too few.',
    },
    handsOn: {
      intro: 'Trace each loop by hand: how many times does it run?',
      activity: mc('Trace the loop', 'Predict before you run.', [
        q('How many times does this print?', ['5', '6', '4'], 0, undefined, ['for i in range(5):', '    print("hi")']),
        q('What is printed last?', ['1', '0', '2'], 0, undefined, ['n = 3', 'while n > 0:', '    print(n)', '    n = n - 1']),
        q('Which numbers are printed?', ['1 3 5', '2 4', '1 2 3 4 5'], 0, 'continue skips the even numbers.', ['for i in range(1, 6):', '    if i % 2 == 0:', '        continue', '    print(i)']),
      ]),
    },
    environment: py(
      'fp-18-loops.py',
      `# Week 18: Loop practice
# 1. Numbers 1-20 with a for loop
for i in range(1, 21):
    print(i, end=" ")
print()

# 2. The same with a while loop
n = 1
while n <= 20:
    print(n, end=" ")
    n = n + 1
print()

# 3. Countdown to liftoff
count = 10
while count > 0:
    print(count)
    count = count - 1
print("Liftoff!")

# YOUR TURN: print only the even numbers 1-20 using continue,
# then a multiplication table for a number you choose.
`,
      `for i in range(1, 21):
    if i % 2 == 1:
        continue
    print(i, end=" ")
print()
n = int(input("Times table for: "))
for i in range(1, 11):
    print(n, "x", i, "=", n * i)
secret = 7
guess = 0
while guess != secret:
    guess = int(input("Guess the secret number (1-10): "))
    if guess != secret:
        print("Not yet!")
print("You got it!")
`,
      'Numbers 1–20 twice, a countdown from 10 and Liftoff!',
      { sampleInputs: ['6', '3', '7'] },
    ),
    challenge: {
      task: 'Code the three challenges: numbers 1–20 (for and while), even numbers with continue, and a countdown to Liftoff!',
      criteria: ['Both a for loop and a while loop.', 'continue used to skip odd numbers.', 'No infinite loops: every while loop changes its variable.'],
    },
    debug: {
      intro: 'This countdown never stops. Which line is missing a change?',
      activity: bug('Infinite loop', 'Which line should change?', ['count = 5', 'while count > 0:', '    print(count)', '    count = count + 1'], 3, ['    count = count - 1', '    count = 5', '    break count'], 'count goes up forever, so count > 0 is always True. Counting down (count - 1) makes the loop end.', true),
    },
    check: quiz([
      q('range(2, 6) gives…', ['2, 3, 4, 5', '2 to 6', '3, 4, 5, 6'], 0),
      q('What does break do?', ['Stops the loop', 'Skips one round', 'Restarts the loop'], 0),
      q('A while loop runs…', ['while its condition is True', 'a fixed number of times', 'once'], 0),
    ]),
  },
  {
    week: 19,
    platform: 'python',
    activityLabel: 'Python Lab (Name Slicer) + slicing prediction',
    hook: 'Text is made of characters in a row, and Python can cut it like a loaf of bread. Welcome to string slicing!',
    explain: [
      'A string is a sequence: in word = "PYTHON", word[0] is "P" and word[-1] is "N".',
      'Slicing word[start:end] takes characters from start up to (not including) end: word[0:3] is "PYT".',
      'split() breaks a sentence into a list of words. " ".join(words) glues them back together.',
      'replace("a", "b") swaps text, and strip() removes spaces from both ends.',
    ],
    vocab: {
      Index: 'The position of a character, starting at 0.',
      Slice: 'Part of a string: text[start:end].',
      'split()': 'Breaks a string into a list.',
      'join()': 'Combines a list of strings into one string.',
      'strip()': 'Removes extra spaces at the start and end.',
    },
    handsOn: {
      intro: 'name = "Ana Maria Lopez". Match each expression to its result.',
      activity: match('Name slicer', 'Match the code to the result.', [
        ['name[0:3]', 'Ana'],
        ['name.split()[2]', 'Lopez'],
        ['name[4:9]', 'Maria'],
        ['name.replace("Maria", "M.")', 'Ana M. Lopez'],
      ], 'Code', 'Result'),
    },
    environment: py(
      'fp-19-name-slicer.py',
      `# Week 19: Name Slicer
full_name = "Ana Maria Lopez"
print(full_name[0:3])                    # slicing: Ana
parts = full_name.split()                # ['Ana', 'Maria', 'Lopez']
print(parts[0])
print(full_name.replace("Maria", "M."))  # Ana M. Lopez

messy = "   hello world   "
print("[" + messy.strip() + "]")         # strip removes the outer spaces

# YOUR TURN: ask for a sentence, then print the word count, the words in
# reverse order, and the sentence with the spaces removed.
`,
      `sentence = input("Type a sentence: ")
words = sentence.split()
print("Word count:", len(words))
print("Reversed:", " ".join(words[::-1]))
print("No spaces:", sentence.replace(" ", ""))
`,
      'Ana, then Ana, then Ana M. Lopez: slicing, splitting and replacing in action.',
      { sampleInputs: ['I love coding in Python'] },
    ),
    challenge: {
      criteria: ['Prints the word count.', 'Prints the words in reverse order.', 'Prints the sentence with spaces removed.'],
    },
    debug: {
      intro: 'This should print "Ana", but prints "An". Which line is wrong?',
      activity: bug('Off-by-one slice', 'Find the line.', ['name = "Ana Lopez"', 'first = name[0:2]', 'print(first)'], 1, ['first = name[0:3]', 'first = name[1:3]', 'first = name[0:2:3]'], 'The end index is not included. To get 3 letters (indexes 0, 1, 2), slice to 3.', true),
    },
    check: quiz([
      q('What is "CODE"[1]?', ['O', 'C', 'D'], 0),
      q('What is "hello world".split()?', ['["hello", "world"]', '"helloworld"', '["h", "e", "l", "l", "o"]'], 0),
      q('What does "  hi  ".strip() give?', ['"hi"', '"  hi"', '"hi  "'], 0),
    ]),
  },
  {
    week: 20,
    platform: 'python',
    activityLabel: 'Python Lab (Text Toolkit) + ASCII comparison true or false',
    hook: 'Why does Python think "Zebra" comes before "apple"? The secret is the number behind every character.',
    explain: [
      'upper() and lower() change the case: "Hi".upper() is "HI".',
      'len(text) counts the characters. text.find("cat") gives the position of "cat", or -1 if it is not there.',
      '"Your password has {} characters".format(8) builds a message by filling in the {} gap.',
      'Every character has an ASCII number: ord("A") is 65 and ord("a") is 97. Strings are compared character by character using these numbers, so "Z" (90) < "a" (97).',
    ],
    vocab: {
      'upper() / lower()': 'Change text to UPPERCASE or lowercase.',
      'len()': 'Counts the characters in a string (or items in a list).',
      'find()': 'Finds where a substring starts, or -1.',
      'format()': 'Fills values into {} gaps in a string.',
      'ord()': 'Gives the ASCII number of a character.',
    },
    handsOn: {
      intro: 'Remember: "A" is 65, "Z" is 90, "a" is 97. True or false?',
      activity: tf('ASCII comparison', 'Decide each comparison.', [
        ['"a" < "b"', true],
        ['"Z" < "a"', true, '"Z" is 90 and "a" is 97.'],
        ['"apple" < "Apple"', false, '"a" (97) is bigger than "A" (65).'],
        ['"cat" == "Cat"', false, 'Python is case-sensitive.'],
        ['"cat".upper() == "CAT"', true],
      ]),
    },
    environment: py(
      'fp-20-text-toolkit.py',
      `# Week 20: Password Strength Hint
password = input("Choose a password: ")
print("Your password has {} characters".format(len(password)))
if len(password) < 8:
    print("Hint: use at least 8 characters.")
else:
    print("Good length!")

print(ord("A"), ord("a"))   # ASCII numbers behind the letters
print("Z" < "a")            # True: 90 < 97

# YOUR TURN: Text Toolkit. Ask for a sentence and print it in UPPERCASE,
# lowercase, its length, and whether it contains "python" (any case).
`,
      `sentence = input("Type a sentence: ")
print(sentence.upper())
print(sentence.lower())
print("Length:", len(sentence))
print("Contains python:", sentence.lower().find("python") != -1)
`,
      'Your password has 8 characters (example): format() builds the message.',
      { sampleInputs: ['sunflower', 'I am learning Python'] },
    ),
    challenge: {
      criteria: ['UPPERCASE and lowercase versions printed.', 'The length printed with len().', 'Checks for "python" in any case (hint: lower() first).'],
    },
    debug: {
      intro: 'The user types "I like PYTHON" but the program says False. Which line is the bug?',
      activity: bug('Case trouble', 'Find the line.', ['text = input("Sentence: ")', 'found = text.find("python") != -1', 'print(found)'], 1, ['found = text.lower().find("python") != -1', 'found = text.find("PYTHON") == -1', 'found = text.upper().find("python") != -1'], 'find() is case-sensitive. Make the text lowercase first so PYTHON, Python and python all match.', true),
    },
    check: quiz([
      q('What does "Hello".lower() give?', ['"hello"', '"HELLO"', '"Hello"'], 0),
      q('What does "banana".find("n") give?', ['2', '1', '-1'], 0),
      q('Why is "B" < "a" True?', ['"B" is 66 and "a" is 97 in ASCII', 'B comes first in the alphabet', 'Capital letters are always True'], 0),
    ]),
  },
  {
    week: 21,
    platform: 'python',
    activityLabel: 'Python Lab (greet() function) + spot the repeated code',
    hook: 'If you do something again and again, give it a name! That is exactly what a function is.',
    explain: [
      'A function is a named, reusable block of code.',
      'def greet(): defines it. The indented lines are its body. Defining it does NOT run it.',
      'greet() calls it: now the body runs. You can call it as many times as you like.',
      'Good function names say what they do: print_quote, not stuff.',
    ],
    vocab: {
      Function: 'A named block of code you can reuse.',
      def: 'The keyword that defines a function.',
      Call: 'Running a function by writing its name and ().',
      Body: 'The indented lines inside a function.',
    },
    handsOn: {
      intro: 'Put the lines in order to define greet() and call it twice.',
      activity: order('Build a function', 'Arrange the lines.', ['def greet():', '    print("Welcome to Python class!")', 'greet()   # first call', 'greet()   # second call']),
    },
    environment: py(
      'fp-21-functions.py',
      `# Week 21: What is a function?
def greet():
    print("Welcome to Python class!")

greet()   # call it once
greet()   # call it again

# YOUR TURN: write two functions, say_name() and say_hobby(),
# and call each of them twice.
`,
      `def say_name():
    print("My name is Ana.")

def say_hobby():
    print("I love drawing comics.")

def favourite_quote():
    print("Every expert was once a beginner.")

say_name()
say_hobby()
say_name()
say_hobby()
favourite_quote()
`,
      'Welcome to Python class! printed twice: from two calls to the same function.',
    ),
    challenge: {
      criteria: ['Two functions with clear names.', 'Each one called twice.', 'Bonus: a function that prints your favourite quote, called 3 times.'],
    },
    debug: {
      intro: 'This program prints nothing at all. Why?',
      activity: bug('Never called', 'Which line is missing something?', ['def cheer():', '    print("Go team!")', 'cheer'], 2, ['cheer()', 'def cheer()', 'print(cheer)'], 'Writing cheer without () only names the function. Add () to call it.', true),
    },
    check: quiz([
      q('Which keyword defines a function?', ['def', 'fun', 'function'], 0),
      q('When does the body of a function run?', ['When it is called', 'When it is defined', 'Never'], 0),
      q('Which is like a function in real life?', ['A recipe you can follow again and again', 'A single sandwich', 'A pencil'], 0),
    ]),
  },
  {
    week: 22,
    platform: 'python',
    activityLabel: 'Python Lab (sentence analyzer) + match built-in functions',
    hook: 'Python comes with a toolbox of functions already built and tested. Today you open the toolbox.',
    explain: [
      'Calling a function means writing its name followed by (), with any values inside.',
      'Built-ins you know: print(), input(), len(), type(), int(), str(). New: round(), max(), min(), sum(), sorted().',
      'Built-in functions are already tested, so they save time and avoid bugs.',
      'You can put one call inside another: len(input("Word: ")).',
    ],
    vocab: {
      'Built-in function': 'A function that comes with Python.',
      'round()': 'Rounds a number: round(3.7) is 4.',
      'max() / min()': 'The biggest or smallest value.',
      'sum()': 'Adds up all the numbers in a list.',
    },
    handsOn: {
      intro: 'Match each built-in function to what it does.',
      activity: match('Built-in toolbox', 'Match the function to its job.', [
        ['len("hello")', '5'],
        ['round(2.6)', '3'],
        ['max([4, 9, 2])', '9'],
        ['sum([1, 2, 3])', '6'],
        ['type(1.5)', "<class 'float'>"],
      ], 'Call', 'Result'),
    },
    environment: py(
      'fp-22-built-ins.py',
      `# Week 22: Built-in functions working together
sentence = input("Type a sentence: ")
print("Length:", len(sentence))
print("Type:", type(sentence))
print("Words:", len(sentence.split()))
print("Rounded 7.6:", round(7.6))

# YOUR TURN: ask for 3 test scores and use at least 4 built-ins
# (int, max, min, sum, round, len…) to analyse them.
`,
      `sentence = input("Type a sentence: ")
print("Length:", len(sentence), "Words:", len(sentence.split()))
a = int(input("Score 1: "))
b = int(input("Score 2: "))
c = int(input("Score 3: "))
scores = [a, b, c]
print("Highest:", max(scores))
print("Lowest:", min(scores))
print("Total:", sum(scores))
print("Average:", round(sum(scores) / len(scores), 1))
print("Sorted:", sorted(scores))
`,
      "Length: 24 then Type: <class 'str'> (example): built-ins working together.",
      { sampleInputs: ['Python is fun to learn!', '80', '95', '72'] },
    ),
    challenge: {
      criteria: ['Uses at least 4 different built-in functions.', 'Works on information the user types in.', 'Each result printed with a label.'],
    },
    debug: {
      intro: 'Which line gives a TypeError?',
      activity: bug('Wrong argument', 'Find the line.', ['scores = [5, 8, 3]', 'print(sum(scores))', 'print(len(42))'], 2, ['print(len("42"))', 'print(len[42])', 'print(42.len())'], 'len() needs something with a length, like a string or list. A number has no length.', true),
    },
    check: quiz([
      q('What does round(4.2) give?', ['4', '5', '4.0'], 0),
      q('Why use built-in functions?', ['They are ready-made and already tested', 'They are slower', 'You must always use them'], 0),
      q('What does min([7, 3, 9]) give?', ['3', '7', '9'], 0),
    ]),
  },
  {
    week: 23,
    platform: 'python',
    activityLabel: 'Python Lab (greet with arguments, calculate_area) + predict the call',
    hook: 'A greet() that only says “Welcome!” is boring. Let’s make functions that work with ANY name or number you give them.',
    explain: [
      'Parameters are names in the def line: def greet(name):. Arguments are the values you pass in: greet("Ana").',
      'A function can take several arguments separated by commas: def calculate_area(length, width):',
      'A default value is used when no argument is given: def greet(name, age=10):',
      'Arguments make one function useful in many situations.',
    ],
    vocab: {
      Parameter: 'A name in the function definition that receives a value.',
      Argument: 'The value you pass when calling a function.',
      'Default value': 'A value a parameter uses if none is given.',
      Flexible: 'Works for many different inputs.',
    },
    handsOn: {
      intro: 'Predict each call.',
      activity: mc('Predict the call', 'What is printed?', [
        q('greet("Ravi") prints…', ['Welcome, Ravi!', 'Welcome, name!', 'Error'], 0, undefined, ['def greet(name):', '    print("Welcome, " + name + "!")']),
        q('introduce("Mia") prints…', ['Mia is 10', 'Mia is age', 'Error'], 0, 'age uses its default value 10.', ['def introduce(name, age=10):', '    print(name, "is", age)']),
        q('introduce("Leo", 12) prints…', ['Leo is 12', 'Leo is 10', 'Error'], 0),
      ]),
    },
    environment: py(
      'fp-23-arguments.py',
      `# Week 23: Arguments make functions flexible
def greet(name, age=10):
    print("Welcome, " + name + "! You are", age)

greet("Ana", 11)
greet("Ravi")          # uses the default age

def calculate_area(length, width):
    area = length * width
    print("Area:", area)

calculate_area(5, 3)

# YOUR TURN: call calculate_area with 3 different sets of values.
`,
      `def calculate_area(length, width):
    area = length * width
    print("Area of", length, "x", width, "=", area)
    return area

calculate_area(5, 3)
calculate_area(10, 10)
calculate_area(7, 2)
`,
      'Welcome, Ana! then Welcome, Ravi!: same function, different results.',
    ),
    challenge: {
      criteria: ['calculate_area(length, width) defined with two parameters.', 'Prints (and returns) the area.', 'Called with 3 different sets of values.'],
    },
    debug: {
      intro: 'Which line gives a TypeError (missing argument)?',
      activity: bug('Missing argument', 'Find the line.', ['def area(length, width):', '    print(length * width)', 'area(5)'], 2, ['area(5, 4)', 'area[5, 4]', 'area()'], 'area needs two arguments, length and width. Only one was given.', true),
    },
    check: quiz([
      q('In def add(a, b):, a and b are…', ['parameters', 'keywords', 'strings'], 0),
      q('In add(2, 3), 2 and 3 are…', ['arguments', 'parameters', 'functions'], 0),
      q('What is a default value for?', ['It is used when no argument is given', 'It makes the function faster', 'It deletes the argument'], 0),
    ]),
  },
  {
    week: 24,
    platform: 'python',
    activityLabel: 'Python Lab (print vs return) + local or global true or false',
    hook: 'What happens inside a function stays inside a function, unless you return it!',
    explain: [
      'Each call creates its own temporary memory space. Variables made inside are local: they vanish when the function ends.',
      'return sends a value back to where the function was called, so you can store and reuse it.',
      'A function that only prints shows the value but gives back None, which you cannot calculate with.',
      'Functions can print, return, or both.',
    ],
    vocab: {
      return: 'Sends a value back out of a function.',
      'Local variable': 'A variable that exists only inside its function.',
      None: 'Python’s value for “nothing”, returned when there is no return.',
      Scope: 'Where in the program a variable can be used.',
    },
    handsOn: {
      intro: 'True or false?',
      activity: tf('Local memory', 'Decide each statement.', [
        ['A variable created inside a function can be used after the function ends.', false],
        ['return sends a value back to the caller.', true],
        ['A function with only print() returns None.', true],
        ['Each call gets its own fresh local variables.', true],
      ]),
    },
    environment: py(
      'fp-24-return.py',
      `# Week 24: print vs return
def add_print(a, b):
    print(a + b)       # shows it, but gives back None

def add_return(a, b):
    return a + b       # gives the value back

add_print(2, 3)
result = add_return(2, 3)
print(result * 10)     # 50: a returned value can be reused

def make_secret():
    secret = 42        # local variable
    return secret
print(make_secret())
# print(secret)       # remove the # : NameError, secret is local!

# YOUR TURN: rewrite calculate_area to use return, then use the
# result to work out the cost of carpet at 3 dollars per square metre.
`,
      `def calculate_area(length, width):
    return length * width

room = calculate_area(4, 5)
print("Area:", room)
print("Carpet cost:", room * 3, "dollars")
print("Two rooms:", calculate_area(4, 5) + calculate_area(3, 3))
`,
      '5 then 50: only the returned value can be reused in further calculations.',
    ),
    challenge: {
      criteria: ['calculate_area uses return.', 'The returned area is reused in a new calculation.', 'A drawing of the function’s local memory box.'],
    },
    debug: {
      intro: 'This prints None instead of 25. Which line is the bug?',
      activity: bug('Print instead of return', 'Find the line.', ['def square(n):', '    print(n * n)', 'answer = square(5)', 'print("Answer is", answer)'], 1, ['    return n * n', '    print(return n * n)', '    n * n'], 'The function prints 25 but returns nothing (None). Use return so answer gets the value.', true),
    },
    check: quiz([
      q('What does a function return if it has no return line?', ['None', '0', 'An error'], 0),
      q('Can you use a local variable outside its function?', ['No', 'Yes', 'Only on Mondays'], 0),
      q('Which lets you write total = double(4) + 1?', ['def double(n): return n * 2', 'def double(n): print(n * 2)', 'Both'], 0),
    ]),
  },
  {
    week: 25,
    platform: 'revision',
    activityLabel: 'Grade 1 revision: concept matching + mixed mini-challenges',
    hook: 'Revision week! Let’s make sure every Grade 1 idea is solid before the mock assessment.',
    explain: [
      'Computers use binary (bits and bytes) and run code through Write → Translate → Execute → Output.',
      'Variables, data types and type conversion (int(), float(), str()).',
      'Collections (list, tuple, set, dictionary) and operators.',
      'Decisions with if/elif/else and repeats with for/while loops.',
    ],
    vocab: {
      Binary: 'Numbers written with 0 and 1.',
      Conversion: 'Changing a value’s type.',
      Condition: 'Something that is True or False.',
      Loop: 'Code that repeats.',
    },
    handsOn: {
      intro: 'Grade 1 concept matching worksheet.',
      activity: match('Concept match', 'Match each idea to its example.', [
        ['Byte', '8 bits'],
        ['Type conversion', 'int("5")'],
        ['Dictionary', '{"name": "Ana"}'],
        ['Modulus', '10 % 3'],
        ['Decision', 'if age >= 10:'],
        ['Loop', 'for i in range(5):'],
      ], 'Concept', 'Example'),
    },
    environment: py(
      'fp-25-grade1-revision.py',
      `# Week 25: one small program with a loop, a condition and a list
numbers = [3, 8, 12, 5, 0]
for n in numbers:
    if n % 2 == 0:
        print(n, "is even")
    else:
        print(n, "is odd")

# YOUR TURN: rebuild your Week 16 Math Problem Solver from memory,
# with a new twist (e.g. count how many even numbers there are).
`,
      `numbers = [3, 8, 12, 5, 0]
evens = 0
for n in numbers:
    if n % 2 == 0:
        evens = evens + 1
print("Even numbers:", evens, "out of", len(numbers))
`,
      'Each number is labelled even or odd.',
    ),
    challenge: {
      task: 'Solve the mixed mini-challenges (Weeks 1–16), debug 3 broken programs and rebuild the Week 16 project with a new twist.',
      criteria: ['One program combining a loop, a condition and a list.', '3 broken programs fixed.', 'You can explain to a partner how for and while loops differ.'],
    },
    debug: {
      intro: 'Which line has the bug?',
      activity: bug('Revision bug', 'Find the error.', ['age = input("Age? ")', 'if age >= 10:', '    print("Welcome!")'], 1, ['if int(age) >= 10:', 'if age => 10:', 'if "age" >= 10:'], 'input() returns text, and Python cannot compare text with a number. Convert with int().', true),
    },
    check: quiz([
      q('What is 5 in binary (4 bits)?', ['0101', '0011', '1010'], 0),
      q('Which collection cannot be changed?', ['Tuple', 'List', 'Dictionary'], 0),
      q('Which loop is best for “repeat until the user types quit”?', ['while', 'for', 'neither'], 0),
    ]),
  },
  {
    week: 26,
    platform: 'revision',
    activityLabel: 'Grade 2 revision: String Toolkit + slicing speed round',
    hook: 'Strings and functions are the heart of Grade 2. Today you polish both before the mock assessment.',
    explain: [
      'String slicing, split/join/replace/strip and upper/lower.',
      'Strings compare character by character using ASCII numbers.',
      'Functions take arguments and can return a value.',
      'return gives a value back; print only shows it.',
    ],
    vocab: {
      Slice: 'Part of a string.',
      Method: 'A function attached to a value, like text.upper().',
      Argument: 'A value passed into a function.',
      return: 'Sends a value back from a function.',
    },
    handsOn: {
      intro: 'Speed round: predict the output of 5 slicing expressions. word = "COMPUTER".',
      activity: mc('Slicing speed round', 'Predict each one.', [
        q('word[0:4]', ['COMP', 'COMPU', 'OMPU'], 0),
        q('word[-3:]', ['TER', 'UTE', 'ER'], 0),
        q('word[2]', ['M', 'O', 'P'], 0),
        q('word[::2]', ['CMUE', 'OPTR', 'COMP'], 0, 'Every second character: C, M, U, E.'),
        q('word.lower()[3:5]', ['pu', 'PU', 'mp'], 0),
      ]),
    },
    environment: py(
      'fp-26-string-toolkit.py',
      `# Week 26: String Toolkit with functions
def word_count(sentence):
    return len(sentence.split())

def shout(text):
    return text.upper() + "!"

text = input("Type a sentence: ")
print("Words:", word_count(text))
print(shout(text))
print("Clean:", text.strip().replace("  ", " "))
print("First word:", text.split()[0])

# YOUR TURN: add a function initials(name) that returns the first letter
# of each word, e.g. "Ana Maria Lopez" -> "AML".
`,
      `def initials(name):
    letters = ""
    for word in name.split():
        letters = letters + word[0].upper()
    return letters

print(initials("Ana Maria Lopez"))
print(initials(input("Your full name: ")))
`,
      'The sentence analysed by four different string methods.',
      { sampleInputs: ['coding with python is great'] },
    ),
    challenge: {
      task: 'Build a String Toolkit using 4 string methods, fix a function that prints instead of returning, and write a function that returns the word count of a sentence.',
      criteria: ['At least 4 different string methods.', 'At least one function with an argument and return.', 'A function call traced on paper, including its local variables.'],
    },
    debug: {
      intro: 'This function should return the word count, but total is None. Which line?',
      activity: bug('Print vs return', 'Find the line.', ['def count_words(s):', '    print(len(s.split()))', 'total = count_words("hi there")', 'print(total + 1)'], 1, ['    return len(s.split())', '    return print(s)', '    len(s.split())'], 'print shows the number but the function still returns None. Use return.', true),
    },
    check: quiz([
      q('What does "a,b,c".split(",") give?', ['["a", "b", "c"]', '"abc"', '["a,b,c"]'], 0),
      q('What does "-".join(["x", "y"]) give?', ['"x-y"', '"xy-"', '["x-y"]'], 0),
      q('A function that returns a value can be used…', ['inside calculations', 'only with print', 'only once'], 0),
    ]),
  },
  {
    week: 27,
    platform: 'revision',
    activityLabel: 'Mock assessment: 5-part practical worksheet + quiz + /20 self-check rubric',
    hook: 'Mock assessment day! It is low-stakes practice: a chance to see how much you have learned.',
    explain: [
      'Theory: hardware/software, binary, the code-to-output journey, data types, operators, strings and functions.',
      'Practical: a 5-part worksheet: (1) variables of each type, (2) if/elif/else, (3) a loop pattern, (4) string slicing, (5) a function with an argument and return.',
      'Live challenge: race to solve a mini task, such as a one-line function that doubles a number.',
      'Scoring uses the /20 rubric. This page offers a self-check only: your instructor gives the real score.',
    ],
    vocab: {
      Assessment: 'A check of what you have learned.',
      Rubric: 'A table that explains how work is scored.',
      'Self-assessment': 'Scoring your own work honestly to see what to improve.',
    },
    handsOn: {
      intro: 'Quiz questions from the assessment.',
      activity: mc('Theory quiz', 'Answer each question.', [
        q('What is the difference between a list and a tuple?', ['A list can change; a tuple cannot', 'A tuple can change; a list cannot', 'There is no difference'], 0),
        q('What does the modulus operator (%) return?', ['The remainder', 'The percentage', 'The quotient'], 0),
        q('What keyword sends a value back out of a function?', ['return', 'print', 'def'], 0),
        q('True or False: while loops always run a fixed number of times.', ['False', 'True'], 0, 'A while loop runs until its condition becomes False, which can be any number of times.'),
      ]),
    },
    environment: py(
      'fp-27-mock-worksheet.py',
      `# Week 27: Mock assessment practical worksheet. Complete each part.

# Part 1: one variable of each data type (int, float, str, bool)
age = 11

# Part 2: an if/elif/else program
score = 72

# Part 3: a loop that prints a pattern (e.g. *, **, ***)
for i in range(1, 4):
    print("*" * i)

# Part 4: string slicing / manipulation
word = "assessment"

# Part 5: a function with an argument and a return value
def double(n):
    return n * 2
print(double(21))
`,
      `# Part 1
age = 11
height = 1.45
name = "Ana"
ready = True
print(type(age), type(height), type(name), type(ready))
# Part 2
score = 72
if score >= 80:
    print("Great")
elif score >= 60:
    print("Good")
else:
    print("Keep going")
# Part 3
for i in range(1, 5):
    print("*" * i)
# Part 4
word = "assessment"
print(word[0:6], word.upper(), len(word), word.count("s"))
# Part 5
def double(n):
    return n * 2
print(double(21))
`,
      'All 5 parts run, each with correct output.',
    ),
    challenge: {
      criteria: ['All 5 worksheet parts completed.', 'Code runs without major errors.', 'Self-check scored with the /20 rubric.', 'Your instructor reviews the result 1:1 if needed.'],
      activity: RUBRIC_27,
    },
    debug: {
      intro: 'Live challenge: one line is wrong in this doubling function.',
      activity: bug('Live challenge', 'Find the bug.', ['def double(n):', '    return n + 2', 'print(double(5))'], 1, ['    return n * 2', '    return n ** 2', '    print(n * 2)'], 'Doubling means multiplying by 2. n + 2 adds 2, so double(5) would give 7 instead of 10.', true),
    },
    check: quiz([
      q('A rubric helps you…', ['understand how work is scored', 'write code faster', 'skip the test'], 0),
      q('Which part tests functions?', ['Part 5', 'Part 1', 'Part 3'], 0),
      q('What score band is 13/20?', ['Good (12–15)', 'Excellent (16+)', 'Revisit'], 0),
    ]),
  },
  {
    week: 28,
    platform: 'revision',
    activityLabel: 'Escape room (4 locks) + team bug relay + reflection',
    hook: 'You are locked in a Python escape room! Only code-reading skills will open the four locks.',
    explain: [
      'Each lock shows a short program. Work out its output to choose the key.',
      'Read line by line and keep track of each variable, like a detective with a notebook.',
      'Team relay: each person fixes one bug in a shared broken program.',
      'Creative challenge: the silliest working program using 2 functions!',
    ],
    vocab: {
      Trace: 'Follow code line by line to predict what it does.',
      Relay: 'A team game where each person does one part.',
      Reflection: 'Thinking about what you learned and how you feel about it.',
    },
    handsOn: {
      intro: 'Open all four locks to reveal the final message.',
      activity: ESCAPE_28,
    },
    environment: py(
      'fp-28-silly-functions.py',
      `# Week 28: Creative challenge: the silliest working program with 2 functions
def robot_voice(text):
    return text.upper() + " BEEP BOOP"

def repeat(text, times):
    return (text + " ") * times

print(robot_voice("hello human"))
print(repeat("banana", 3))

# YOUR TURN: make it even sillier! Combine the two functions.
`,
      `def robot_voice(text):
    return text.upper() + " BEEP BOOP"

def repeat(text, times):
    return (text + " ") * times

print(robot_voice(repeat("pizza", 2)))
print(repeat(robot_voice("dance"), 2))
`,
      'Silly but working output from two functions.',
    ),
    challenge: {
      task: 'Revisit and correct your Week 27 answers, practise 3 tricky-topic problems, and finish the reflection.',
      criteria: ['Week 27 answers corrected.', '3 tricky-topic problems practised.', 'Reflection: “One thing I’m proud of from Grade 1–2 so far is…”'],
      activity: planner('Reflection', 'Write your reflection (kept in this browser).', [
        { label: 'Tricky topics I practised', hint: 'e.g. slicing, return' },
        { label: 'One thing I’m proud of from Grade 1–2 so far is…', hint: 'Your own words', long: true },
        { label: 'A question I still have', hint: 'Ask it in the open Q&A' },
      ]),
    },
    debug: {
      intro: 'Team relay: this shared program has a bug. Find it.',
      activity: bug('Relay bug', 'Which line is wrong?', ['def greet(name)', '    return "Hi " + name', 'print(greet("Sam"))'], 0, ['def greet(name):', 'def greet name:', 'define greet(name):'], 'A def line must end with a colon :', true),
    },
    check: quiz([
      q('What does "ab" * 3 give?', ['"ababab"', '"ab3"', 'Error'], 0),
      q('What is the first step in tracing code?', ['Read the first line and note the variables', 'Run it many times', 'Delete it'], 0),
      q('How many locks did the escape room have?', ['4', '2', '10'], 0),
    ]),
  },
  {
    week: 29,
    platform: 'python',
    activityLabel: 'Mini project: Calculator (menu, functions, divide-by-zero test)',
    hook: 'Time to build a tool you can really use: your own calculator, with an optional scientific mode!',
    explain: [
      'Plan the menu: which operations? +, -, ×, ÷ and maybe power and square root.',
      'Write one function per operation, e.g. def add(a, b): return a + b.',
      'Ask the user to choose an operation with input(), then use if/elif to call the right function.',
      'Test edge cases: dividing by zero must show a friendly message, not a crash.',
    ],
    vocab: {
      Menu: 'A list of choices shown to the user.',
      'Edge case': 'An unusual input that might break the program.',
      ZeroDivisionError: 'The error Python raises when you divide by zero.',
      'math.sqrt()': 'Square root from the math module.',
    },
    handsOn: {
      intro: 'Plan your calculator.',
      activity: planner('Calculator plan', 'Decide before you code.', [
        { label: 'Operations I will support', hint: '+ - * / and maybe ** or √' },
        { label: 'Function names', hint: 'add, subtract, multiply, divide…' },
        { label: 'How I handle divide by zero', hint: 'e.g. if b == 0: print a friendly message', long: true },
      ]),
    },
    environment: py(
      'fp-29-calculator.py',
      `# Week 29: Calculator project
def add(a, b):
    return a + b

def subtract(a, b):
    return a - b

def multiply(a, b):
    return a * b

def divide(a, b):
    if b == 0:
        return "Oops: you cannot divide by zero!"
    return a / b

print("Calculator: + - * /")
a = float(input("First number: "))
op = input("Operation (+ - * /): ")
b = float(input("Second number: "))

if op == "+":
    print(add(a, b))
elif op == "-":
    print(subtract(a, b))
elif op == "*":
    print(multiply(a, b))
elif op == "/":
    print(divide(a, b))
else:
    print("Unknown operation")

# YOUR TURN: add power (**) and square root (import math, math.sqrt).
`,
      `import math

def add(a, b):
    return a + b

def subtract(a, b):
    return a - b

def multiply(a, b):
    return a * b

def divide(a, b):
    if b == 0:
        return "Oops: you cannot divide by zero!"
    return a / b

def power(a, b):
    return a ** b

print("Calculator: + - * / ** sqrt")
a = float(input("First number: "))
op = input("Operation (+ - * / ** sqrt): ")
if op == "sqrt":
    print(math.sqrt(a) if a >= 0 else "No square root of a negative number")
else:
    b = float(input("Second number: "))
    if op == "+":
        print(add(a, b))
    elif op == "-":
        print(subtract(a, b))
    elif op == "*":
        print(multiply(a, b))
    elif op == "/":
        print(divide(a, b))
    elif op == "**":
        print(power(a, b))
    else:
        print("Unknown operation")
`,
      'A working calculator that handles whole numbers, decimals and divide by zero.',
      { sampleInputs: ['8', '/', '0'] },
    ),
    challenge: {
      criteria: ['One function per operation.', 'A menu with if/elif that calls the right function.', 'Tested with whole numbers, decimals and divide by zero.', 'Shown in a small group: 3 operations working.'],
      activity: checklist('Test plan', 'Tick each test when it passes.', ['5 + 3 = 8.0', '2.5 * 4 = 10.0', '9 / 0 shows a friendly message', 'An unknown operation shows a message', 'Bonus: power or square root works']),
    },
    debug: {
      intro: 'This calculator crashes on 9 / 0. Which line needs to change?',
      activity: bug('Divide by zero', 'Find the line.', ['def divide(a, b):', '    return a / b', 'print(divide(9, 0))'], 1, ['    return "Cannot divide by zero" if b == 0 else a / b', '    return a // b', '    return b / a'], 'Dividing by zero raises a ZeroDivisionError. Check b == 0 first and return a friendly message.', true),
    },
    check: quiz([
      q('Why write one function per operation?', ['Each job is clear and reusable', 'Python needs it', 'It makes the program longer'], 0),
      q('What is 9 / 0 in Python?', ['A ZeroDivisionError', '0', 'Infinity'], 0),
      q('Why use float(input()) here?', ['So decimals like 2.5 work', 'So text works', 'It is required for print'], 0),
    ]),
  },
  {
    week: 30,
    platform: 'python',
    activityLabel: 'Mini project: Movie Ticket Booking with discount rules',
    hook: 'You are the cinema’s programmer! Write the code that works out ticket prices and discounts.',
    explain: [
      'Plan the rules first: children under 12 pay half price; groups of 4 or more get 10% off.',
      'Collect the inputs: number of tickets and each customer’s age.',
      'Use if/elif/else inside a function to work out each ticket’s price.',
      'Test every rule: one adult, one child and a group booking.',
    ],
    vocab: {
      Discount: 'Money taken off the price.',
      Percentage: 'Parts per hundred: 10% off means pay 90%.',
      Rule: 'A condition that changes the result.',
      Total: 'The final amount to pay.',
    },
    handsOn: {
      intro: 'Ticket price is $10. Under 12 = half price. 4+ tickets = 10% off the total. Work out each total.',
      activity: mc('Price check', 'Calculate the totals.', [
        q('1 adult', ['$10', '$5', '$9'], 0),
        q('1 child (age 8)', ['$5', '$10', '$4.50'], 0),
        q('4 adults', ['$36', '$40', '$30'], 0, '4 × $10 = $40, minus 10% = $36.'),
      ]),
    },
    environment: py(
      'fp-30-movie-tickets.py',
      `# Week 30: Movie Ticket Booking
PRICE = 10   # dollars per ticket

def ticket_price(age):
    if age < 12:
        return PRICE * 0.5      # children: 50% off
    return PRICE

tickets = int(input("How many tickets? "))
total = 0
for i in range(tickets):
    age = int(input("Age of customer " + str(i + 1) + ": "))
    total = total + ticket_price(age)

if tickets >= 4:
    total = total * 0.9         # groups of 4+: 10% off
print("Total to pay: $" + str(round(total, 2)))

# YOUR TURN: add your own rule, e.g. seniors (65+) pay $6.
`,
      `PRICE = 10

def ticket_price(age):
    if age < 12:
        return PRICE * 0.5
    elif age >= 65:
        return 6
    return PRICE

tickets = int(input("How many tickets? "))
total = 0
for i in range(tickets):
    age = int(input("Age of customer " + str(i + 1) + ": "))
    total = total + ticket_price(age)
if tickets >= 4:
    total = total * 0.9
print("Total to pay: $" + str(round(total, 2)))
`,
      'The correct discounted total for each booking.',
      { sampleInputs: ['2', '35', '8'] },
    ),
    challenge: {
      criteria: ['Discount rules planned and written down.', 'Uses functions and if/elif/else.', 'Tested: one adult, one child and a group of 4+.', 'Bonus rule added and tested.'],
    },
    debug: {
      intro: 'Children are charged full price. Which line is the bug?',
      activity: bug('Discount bug', 'Find the line.', ['def ticket_price(age):', '    if age > 12:', '        return 5', '    return 10'], 1, ['    if age < 12:', '    if age = 12:', '    if age > 5:'], 'The rule is “under 12”, which is age < 12. The > sign gives the discount to older customers instead.', true),
    },
    check: quiz([
      q('10% off $50 is…', ['$45', '$40', '$5'], 0),
      q('Why test a group booking?', ['To check the group discount rule works', 'It is not needed', 'Groups are free'], 0),
      q('Which keyword joins two conditions so both must be True?', ['and', 'or', 'not'], 0),
    ]),
  },
  {
    week: 31,
    platform: 'python',
    activityLabel: 'Mini project: Weather Planner + mini weather report',
    hook: 'Be a weather presenter! Your program suggests what to do or wear based on today’s weather.',
    explain: [
      'Plan at least 4 weather categories: sunny, rainy, snowy and windy.',
      'Ask for the weather and the temperature with input().',
      'Use if/elif/else to pick a suggestion, and else for anything unexpected.',
      'Combine conditions: weather == "sunny" and temp >= 25 means hot sun!',
    ],
    vocab: {
      Category: 'A group of similar things.',
      'Combined condition': 'Two conditions joined with and/or.',
      'Default case': 'What happens when no condition matches (else).',
    },
    handsOn: {
      intro: 'Sort each forecast into the best suggestion.',
      activity: sort('Weather suggestions', 'Match forecasts to activities.', ['Beach day', 'Indoor games', 'Build a snowman'], [
        ['sunny and 30°C', 0],
        ['rainy and 15°C', 1],
        ['snowy and -2°C', 2],
        ['windy and rainy', 1],
        ['sunny and 28°C', 0],
      ]),
    },
    environment: py(
      'fp-31-weather-planner.py',
      `# Week 31: Weather Planner
weather = input("Today's weather (sunny/rainy/snowy/windy): ").lower().strip()
temp = int(input("Temperature in °C: "))

if weather == "sunny":
    print("Go to the park and wear sunscreen!")
elif weather == "rainy":
    print("Board games inside, or splash in puddles with boots.")
elif weather == "snowy":
    print("Build a snowman, then hot chocolate.")
elif weather == "windy":
    print("Perfect day to fly a kite!")
else:
    print("I don't know that weather yet: dress in layers.")

# YOUR TURN: use the temperature too, e.g. "sunny" + hot vs "sunny" + cool.
`,
      `weather = input("Today's weather (sunny/rainy/snowy/windy): ").lower().strip()
temp = int(input("Temperature in °C: "))
if weather == "sunny" and temp >= 25:
    print("Hot and sunny: swimming pool time!")
elif weather == "sunny":
    print("Sunny but cool: bike ride with a light jacket.")
elif weather == "rainy" and temp < 10:
    print("Cold rain: stay in and read.")
elif weather == "rainy":
    print("Warm rain: puddle jumping!")
elif weather == "snowy":
    print("Snowman and sledging!")
elif weather == "windy":
    print("Fly a kite!")
else:
    print("Unknown weather: dress in layers.")
`,
      'A different suggestion for each weather type, and a default for anything else.',
      { sampleInputs: ['Sunny', '30'] },
    ),
    challenge: {
      criteria: ['At least 4 weather categories plus an else default.', 'Asks for weather and temperature.', 'Tested with every category and one unexpected input.', 'Bonus: temperature-based suggestions with and.'],
    },
    debug: {
      intro: 'The user types "Sunny" and gets the default message. Which line should change?',
      activity: bug('Capital letters', 'Find the line.', ['weather = input("Weather: ")', 'if weather == "sunny":', '    print("Park day!")', 'else:', '    print("Unknown weather")'], 0, ['weather = input("Weather: ").lower()', 'weather = input("Weather: ").upper()', 'weather = "sunny"'], '"Sunny" is not equal to "sunny". Converting the answer with .lower() makes the check work for any capitalisation.', true),
    },
    check: quiz([
      q('Why add an else at the end?', ['To handle unexpected input', 'To make it run twice', 'It is required by Python'], 0),
      q('weather == "sunny" and temp >= 25 is True when…', ['it is sunny and at least 25°C', 'it is sunny or hot', 'it is never True'], 0),
      q('What does .strip() help with?', ['Removing accidental spaces', 'Making text uppercase', 'Converting to int'], 0),
    ]),
  },
  {
    week: 32,
    platform: 'python',
    activityLabel: 'Mini project: To-Do List App (menu loop with a list)',
    hook: 'Build a real app with a menu that keeps running until the user says stop: your own to-do list!',
    explain: [
      'Plan the menu: 1 Add task, 2 View tasks, 3 Remove task, 4 Exit.',
      'Start with an empty list: tasks = [].',
      'A while True loop shows the menu again and again; break leaves it when the user picks Exit.',
      'tasks.append(task) adds and tasks.remove(task) removes. Check "if task in tasks" before removing!',
    ],
    vocab: {
      'Menu loop': 'A loop that keeps showing choices until the user exits.',
      'append()': 'Adds an item to the end of a list.',
      'remove()': 'Removes an item from a list.',
      in: 'Checks whether an item is in a list.',
    },
    handsOn: {
      intro: 'Complete the menu loop.',
      activity: fill('Menu loop', 'Fill the gaps.', ['tasks = []', 'while True:', '    choice = input("1 Add, 2 View, 3 Exit: ")', '    if choice == "1":', null, '    elif choice == "2":', '        print(tasks)', '    elif choice == "3":', null], ['        tasks.append(input("Task: "))', '        break'], ['        tasks.remove()', '        continue'], true),
    },
    environment: py(
      'fp-32-todo.py',
      `# Week 32: To-Do List App
tasks = []
while True:
    print("1 Add task  2 View tasks  3 Remove task  4 Exit")
    choice = input("Choose: ")
    if choice == "1":
        tasks.append(input("New task: "))
    elif choice == "2":
        for i, task in enumerate(tasks, start=1):
            print(i, task)
    elif choice == "3":
        task = input("Task to remove: ")
        if task in tasks:
            tasks.remove(task)
        else:
            print("That task is not in the list.")
    elif choice == "4":
        print("Goodbye!")
        break
    else:
        print("Please choose 1-4.")

# YOUR TURN: add 'Mark task as done', moving it to a separate done list.
`,
      `tasks = []
done = []
while True:
    print("1 Add  2 View  3 Remove  4 Mark done  5 Exit")
    choice = input("Choose: ")
    if choice == "1":
        tasks.append(input("New task: "))
    elif choice == "2":
        print("To do:", tasks)
        print("Done:", done)
    elif choice == "3":
        task = input("Task to remove: ")
        if task in tasks:
            tasks.remove(task)
        else:
            print("Not found.")
    elif choice == "4":
        task = input("Task you finished: ")
        if task in tasks:
            tasks.remove(task)
            done.append(task)
        else:
            print("Not found.")
    elif choice == "5":
        print("Goodbye!")
        break
`,
      'A menu that keeps running: tasks are added, listed, removed and the app exits on 4.',
      { sampleInputs: ['1', 'homework', '1', 'feed cat', '2', '3', 'swim', '3', 'homework', '2', '4', 'feed cat', '5', '4'] },
    ),
    challenge: {
      criteria: ['Menu with Add, View, Remove and Exit.', 'A while loop keeps the menu running.', 'Removing a missing task shows a message instead of crashing.', 'Bonus: Mark task as done.'],
    },
    debug: {
      intro: 'Removing a task that is not in the list crashes with a ValueError. Which line needs a check?',
      activity: bug('Remove crash', 'Find the line.', ['tasks = ["read"]', 'task = input("Remove: ")', 'tasks.remove(task)'], 2, ['if task in tasks: tasks.remove(task)', 'tasks.remove("task")', 'tasks.pop(task)'], 'remove() raises ValueError if the item is not there. Check with "if task in tasks" first.', true),
    },
    check: quiz([
      q('What keeps the menu showing again and again?', ['A while loop', 'An if statement', 'A dictionary'], 0),
      q('Which line leaves the loop?', ['break', 'continue', 'pass'], 0),
      q('What does tasks.append("x") do?', ['Adds "x" to the end', 'Removes "x"', 'Sorts the list'], 0),
    ]),
  },
];
