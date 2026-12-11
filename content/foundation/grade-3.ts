import type { ChecklistActivity, FeedbackActivity, GitSimActivity, PlannerActivity } from '../../src/activities/types';
import type { FoundationLessonContent } from '../../src/courses/types';
import { bug, match, mc, order, q, quiz, sort, tf } from '../helpers';
import { CURRENCY_NOTE, GIT_ADAPTATION, PIP_ADAPTATION, py, VSCODE_ADAPTATION } from './shared';

/** Grade 3: Python Beginner + Math Logic (Weeks 33–48). Source: Foundation_Program_Presentation.pdf pages 42–58. */

const checklist = (title: string, prompt: string, items: string[]): ChecklistActivity => ({ type: 'checklist', title, prompt, items });
const planner = (title: string, prompt: string, fields: PlannerActivity['fields']): PlannerActivity => ({ type: 'planner', title, prompt, fields });
const feedback = (title: string, prompt: string, sampleFeedback: string[]): FeedbackActivity => ({ type: 'feedback', title, prompt, sampleFeedback });

const GIT_35: GitSimActivity = {
  type: 'git-sim',
  title: 'Git simulator: calculator.py',
  prompt: 'Change the file, then git add, git commit with a clear message, and git push. Make at least 3 commits and look at the history.',
  fileName: 'calculator.py',
  starterContent: '# calculator.py\ndef add(a, b):\n    return a + b\n\nprint(add(2, 3))\n',
  minCommits: 3,
};

const QUIZ_CLASS = `class Question:
    def __init__(self, text, options, correct_answer):
        self.text = text
        self.options = options
        self.correct_answer = correct_answer

    def ask(self):
        print(self.text)
        for letter, option in zip("abc", self.options):
            print(" ", letter + ")", option)
        answer = input("Your answer (a/b/c): ").strip().lower()
        return answer == self.correct_answer
`;

const QUIZ_QUESTIONS = `questions = [
    Question("What does print() do?", ["Shows output", "Deletes code", "Adds numbers"], "a"),
    Question("Which type is 3.5?", ["int", "str", "float"], "c"),
    Question("Which keyword defines a function?", ["func", "def", "class"], "b"),
    Question("What is 2 ** 3?", ["6", "8", "9"], "b"),
    Question("Which collection has key-value pairs?", ["dict", "list", "tuple"], "a"),
]
`;

const RATES = `# Fixed teaching rates set by the teacher (static, NOT live market rates).
rates = {"USD": 1.0, "EUR": 0.92, "INR": 83.1, "GBP": 0.79}
`;

export const lessons: FoundationLessonContent[] = [
  {
    week: 33,
    platform: 'dev-tools',
    activityLabel: 'Python Lab → download my_name.py + VS Code interface matching (adult-assisted guide)',
    adaptation: VSCODE_ADAPTATION,
    hook: 'Real developers write code in an editor on their own computer. Today you meet VS Code and make your first real .py file.',
    explain: [
      'VS Code is a free professional code editor used by developers all over the world.',
      'Python programs are saved as files ending in .py, like my_name.py.',
      'VS Code has a file explorer (left), the editor (middle) and a terminal (bottom) where you run: python my_name.py.',
      'A local setup runs on your own computer. Browser tools like CodeLab or Colab run inside a web page: no install needed.',
    ],
    vocab: {
      Editor: 'A program for writing and editing code.',
      '.py file': 'A file that holds a Python program.',
      Terminal: 'A text window where you type commands.',
      Local: 'On your own computer, not in a browser.',
    },
    guided: {
      intro: 'Optional adult-assisted guide (only on a computer where you are allowed to install software):',
      steps: [
        'An adult downloads VS Code from the official site code.visualstudio.com and installs Python from python.org.',
        'In CodeLab, press ⬇ Download .py to save my_name.py.',
        'In VS Code: File → Open Folder… and choose the folder with my_name.py.',
        'Open the terminal (View → Terminal) and type: python my_name.py (on some computers: python3 my_name.py).',
        'You should see your name and fun fact in the terminal. If not, check that Python is installed and the file is in that folder.',
      ],
    },
    handsOn: {
      intro: 'Match each part of VS Code to its job.',
      activity: match('VS Code tour', 'Match the part to what it does.', [
        ['File explorer', 'Shows the files in your project folder'],
        ['Editor', 'Where you type your code'],
        ['Terminal', 'Where you run python my_name.py'],
        ['.py extension', 'Tells the computer it is a Python file'],
      ], 'Part', 'Job'),
    },
    environment: py(
      'my_name.py',
      `# my_name.py: Week 33
print("Hello from VS Code!")

# YOUR TURN: print your full name and a fun fact about yourself.
# Then press ⬇ Download .py to save this file as my_name.py.
`,
      `print("Hello from VS Code!")
print("My name is Ana Maria Lopez.")
print("Fun fact: I can solve a Rubik's cube in 2 minutes.")
`,
      'Hello from VS Code! (in the CodeLab output, or in the VS Code terminal with an adult).',
    ),
    challenge: {
      criteria: ['my_name.py prints your full name and a fun fact.', 'Saved as a .py file with ⬇ Download .py.', 'Bonus: 2 more small .py files.', 'Compare: what is the same and different from running in a browser?'],
    },
    debug: {
      intro: 'In the terminal, this command fails. Which line is the mistake?',
      activity: bug('Terminal mix-up', 'Which command is wrong?', ['cd my_projects', 'python my_name', 'python my_name.py'], 1, ['python my_name.py', 'run my_name', 'python: my_name'], 'The file is called my_name.py, so the command must include the .py extension.', true),
    },
    check: quiz([
      q('What ends a Python file name?', ['.py', '.doc', '.vs'], 0),
      q('Where do you run a file in VS Code?', ['The terminal', 'The file explorer', 'The title bar'], 0),
      q('Who should help install software?', ['An adult, on a computer you are allowed to use', 'Nobody', 'A website pop-up'], 0),
    ]),
  },
  {
    week: 34,
    platform: 'python',
    activityLabel: 'Python Lab (Magic 8-Ball and dice game) + pip explained',
    adaptation: PIP_ADAPTATION,
    hook: 'Why write everything yourself when Python has ready-made modules? Today you use random to build a Magic 8-Ball.',
    explain: [
      'A module is a file of ready-made Python code. import math or import random gives you its functions.',
      'Use them with module.function(): math.sqrt(16) is 4.0, random.randint(1, 6) rolls a dice.',
      'random.choice(list) picks a random item from a list.',
      'pip is a tool that installs extra modules from the internet on a computer (pip install …). CodeLab explains pip but does not run it.',
    ],
    vocab: {
      Module: 'A file of reusable Python code.',
      import: 'Loads a module so you can use it.',
      pip: 'Python’s package installer (used on a computer, with an adult).',
      'random.randint(a, b)': 'A random whole number from a to b.',
      'math.sqrt()': 'Square root.',
    },
    handsOn: {
      intro: 'Built in, or needs pip?',
      activity: sort('Built-in or install?', 'Sort each module.', ['Built into Python', 'Needs pip install'], [
        ['math', 0],
        ['random', 0],
        ['datetime', 0],
        ['requests (web downloads)', 1],
        ['Pillow (image editing)', 1],
        ['json', 0],
      ]),
    },
    environment: py(
      'fp-34-magic-8-ball.py',
      `# Week 34: Magic 8-Ball with the random module
import random
import math

answers = ["Yes!", "No.", "Maybe", "Ask again later", "Definitely", "I doubt it"]
question = input("Ask the Magic 8-Ball a question: ")
print("The 8-Ball says:", random.choice(answers))

print("Square root of 81 is", math.sqrt(81))
print("Random number 1-100:", random.randint(1, 100))

# YOUR TURN: build a dice game. Roll random.randint(1, 6) in a loop
# until the user types "n".
`,
      `import random
again = "y"
rolls = 0
while again == "y":
    roll = random.randint(1, 6)
    rolls = rolls + 1
    print("You rolled a", roll)
    if roll == 6:
        print("SIX! Lucky!")
    again = input("Roll again? (y/n) ").lower()
print("You rolled", rolls, "times. Bye!")
`,
      'Maybe (example): a different random answer each run.',
      { sampleInputs: ['Will I win today?', 'y', 'y', 'n'] },
    ),
    challenge: {
      criteria: ['Dice game uses random.randint(1, 6).', 'A loop lets the user roll again and again.', 'The game ends when the user says no.'],
    },
    debug: {
      intro: 'This program gives a NameError. Which line is missing?',
      activity: bug('Forgot to import', 'Which line should come first?', ['# dice game', 'roll = random.randint(1, 6)', 'print(roll)'], 0, ['import random', 'from dice import roll', 'pip random'], 'random is a module, so it must be imported before random.randint can be used.', true),
    },
    check: quiz([
      q('How do you use sqrt from math?', ['math.sqrt(9)', 'sqrt.math(9)', 'math(9).sqrt'], 0),
      q('What is pip for?', ['Installing extra modules on a computer', 'Printing', 'Rounding numbers'], 0),
      q('random.randint(1, 6) can give…', ['any whole number from 1 to 6', 'only 1 or 6', 'a decimal'], 0),
    ]),
  },
  {
    week: 35,
    platform: 'dev-tools',
    activityLabel: 'Git simulator (add, commit, push, history) + order the Git steps',
    adaptation: GIT_ADAPTATION,
    hook: 'What if you could rewind your code to yesterday? Git saves snapshots of your work so you never lose a good version.',
    explain: [
      'Git is version control: it tracks every change to your code over time.',
      'A repository (repo) is a project folder that Git tracks. GitHub stores repos online so teams can share them.',
      'git add chooses the changes to save; git commit -m "message" saves a snapshot with a short message.',
      'git push copies your commits to the online repository. Real companies track every change so they can find and undo mistakes.',
    ],
    vocab: {
      Git: 'A tool that tracks changes to files.',
      Repository: 'A project folder tracked by Git.',
      Commit: 'A saved snapshot with a message.',
      Push: 'Send commits to the online repository.',
      'Commit message': 'A short description of what changed.',
    },
    handsOn: {
      intro: 'Practise the real workflow in the simulator.',
      activity: GIT_35,
    },
    challenge: {
      task: 'In the simulator, commit and push your Month 8 mini-project (or calculator.py) with clear commit messages, then look at the history to see each change.',
      criteria: ['At least 3 commits.', 'Each commit message says what changed (e.g. “Add divide function”).', 'All commits pushed.', 'One sentence on why companies track every change.'],
      activity: order('The Git workflow', 'Put the steps in order.', ['Edit your file', 'git add calculator.py', 'git commit -m "Add multiply function"', 'git push']),
    },
    debug: {
      intro: 'Which commit message is least helpful?',
      activity: bug('Bad commit message', 'Find the weakest message.', ['git commit -m "Add divide function"', 'git commit -m "Fix divide by zero crash"', 'git commit -m "stuff"'], 2, ['git commit -m "Add power operation"', 'git commit -m "update"', 'git commit -m "asdf"'], '“stuff” does not say what changed. Good messages describe the change so others (and future you) understand the history.', true),
    },
    check: quiz([
      q('What does a commit save?', ['A snapshot of your code with a message', 'Your password', 'Only the last line'], 0),
      q('What does git push do?', ['Sends commits to the online repository', 'Deletes the repo', 'Runs the code'], 0),
      q('What is GitHub?', ['An online platform to store and share Git repos', 'A programming language', 'A code editor'], 0),
    ]),
    extension: 'With an adult and a teacher-managed class organisation, look at a real repository’s commit history on GitHub.',
  },
  {
    week: 36,
    platform: 'python',
    activityLabel: 'Python Lab (Pet class) + match class words',
    hook: 'A cookie cutter makes many cookies of the same shape. In Python, a class is the cutter and objects are the cookies!',
    explain: [
      'A class is a blueprint: class Pet: describes what every pet has and can do.',
      'An object is one thing made from the class: rex = Pet("Rex", "Woof").',
      'Attributes are an object’s data (self.name). Methods are its functions (def speak(self):).',
      '__init__ runs when an object is created and sets up its attributes. self means “this object”.',
    ],
    vocab: {
      Class: 'A blueprint for creating objects.',
      Object: 'One instance created from a class.',
      Attribute: 'A piece of data stored in an object.',
      Method: 'A function that belongs to a class.',
      '__init__': 'The method that sets up a new object.',
      self: 'The object the method is working on.',
    },
    handsOn: {
      intro: 'Match the code to the OOP word.',
      activity: match('OOP words', 'Match each part.', [
        ['class Pet:', 'Class (blueprint)'],
        ['rex = Pet("Rex", "Woof")', 'Object (instance)'],
        ['self.name = name', 'Attribute'],
        ['def speak(self):', 'Method'],
      ], 'Code', 'Word'),
    },
    environment: py(
      'fp-36-pet-class.py',
      `# Week 36: My first class
class Pet:
    def __init__(self, name, sound):
        self.name = name        # attribute
        self.sound = sound      # attribute

    def speak(self):            # method
        print(self.name, "says", self.sound)

rex = Pet("Rex", "Woof")        # an object made from the class
rex.speak()

# YOUR TURN: create a cat object, then add an age attribute to Pet.
# Then make your own class: Book or Student, with 1 attribute and 1 method.
`,
      `class Pet:
    def __init__(self, name, sound, age):
        self.name = name
        self.sound = sound
        self.age = age

    def speak(self):
        print(self.name, "says", self.sound)

    def birthday(self):
        self.age = self.age + 1
        print(self.name, "is now", self.age)

rex = Pet("Rex", "Woof", 3)
tom = Pet("Tom", "Meow", 2)
rex.speak()
tom.speak()
tom.birthday()

class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    def describe(self):
        print(self.title, "has", self.pages, "pages")

Book("Matilda", 240).describe()
Book("Holes", 272).describe()
`,
      'Rex says Woof: an object created from the Pet class in action.',
    ),
    challenge: {
      criteria: ['Your own class (Book or Student).', 'At least one attribute and one method.', 'Two objects created and used.'],
    },
    debug: {
      intro: 'This class gives an error when speak() is called. Which line is wrong?',
      activity: bug('Forgotten self', 'Find the line.', ['class Dog:', '    def __init__(self, name):', '        self.name = name', '    def speak():', '        print(self.name, "barks")'], 3, ['    def speak(self):', '    def speak(name):', '    speak(self):'], 'Every method needs self as its first parameter so it knows which object it is working on.', true),
    },
    check: quiz([
      q('A class is…', ['a blueprint for objects', 'a single object', 'a loop'], 0),
      q('In rex.speak(), speak is…', ['a method', 'an attribute', 'a class'], 0),
      q('When does __init__ run?', ['When a new object is created', 'When the program ends', 'Never'], 0),
    ]),
  },
  {
    week: 37,
    platform: 'python',
    activityLabel: 'Python Lab (messy vs OOP grade tracker) + advantages true or false',
    hook: 'Tracking 3 students with 9 separate variables gets messy fast. OOP keeps it neat, even for 300 students.',
    explain: [
      'OOP groups related data (name, grade) and actions (report) together in one class.',
      'One class can be reused to make as many objects as you need: no copy-pasting.',
      'A list of objects plus a loop handles any number of students.',
      'Big real-world software (games, banking apps) is built from many classes working together.',
    ],
    vocab: {
      Reuse: 'Using the same code again without rewriting it.',
      Organise: 'Keeping related things together.',
      Model: 'Represent a real-world thing in code.',
      'List of objects': 'A list where every item is an object.',
    },
    handsOn: {
      intro: 'Advantages of the OOP version: true or false?',
      activity: tf('Why OOP?', 'Decide each statement.', [
        ['Adding a 4th student only needs one new line.', true],
        ['OOP means you must write more variables.', false],
        ['A class keeps each student’s data and actions together.', true],
        ['OOP only works for games.', false],
      ]),
    },
    environment: py(
      'fp-37-oop-benefits.py',
      `# Week 37: Messy variables vs one class
# Messy way: 6 separate variables
s1_name = "Ana"; s1_grade = 88
s2_name = "Ravi"; s2_grade = 92
s3_name = "Mia"; s3_grade = 79
print(s1_name, s1_grade)
print(s2_name, s2_grade)
print(s3_name, s3_grade)

# OOP way
class Student:
    def __init__(self, name, grade):
        self.name = name
        self.grade = grade

    def report(self):
        print(self.name + ": " + str(self.grade))

students = [Student("Ana", 88), Student("Ravi", 92), Student("Mia", 79)]
for s in students:
    s.report()

# YOUR TURN: add a 4th student and check the loop still works.
`,
      `class Student:
    def __init__(self, name, grade):
        self.name = name
        self.grade = grade

    def report(self):
        print(self.name + ": " + str(self.grade))

students = [Student("Ana", 88), Student("Ravi", 92), Student("Mia", 79), Student("Leo", 95)]
for s in students:
    s.report()
best = max(students, key=lambda s: s.grade)
print("Top score:", best.name)
`,
      'A clean, looped printout of all 3 students: simpler than the messy version.',
    ),
    challenge: {
      criteria: ['4–5 sentences on why OOP is useful.', 'Your own example (not from class).', 'Names at least 2 advantages.'],
    },
    debug: {
      intro: 'The loop prints an AttributeError. Which line is wrong?',
      activity: bug('Wrong attribute', 'Find the line.', ['class Student:', '    def __init__(self, name):', '        self.name = name', 'kid = Student("Ana")', 'print(kid.nam)'], 4, ['print(kid.name)', 'print(Student.nam)', 'print(name)'], 'The attribute is called name. kid.nam does not exist, so Python raises an AttributeError.', true),
    },
    check: quiz([
      q('Why is a list of objects better than many variables?', ['One loop handles any number of them', 'It uses more memory', 'It is harder to read'], 0),
      q('Which could be a class?', ['Car', 'print', '42'], 0),
      q('Methods are…', ['actions an object can do', 'numbers', 'comments'], 0),
    ]),
  },
  {
    week: 38,
    platform: 'python',
    activityLabel: 'Quiz project part 1: plan + Question class + quiz loop',
    hook: 'Project time: build a real multiple-choice quiz game, powered by a class!',
    explain: [
      'Plan first: choose a topic and write 5 questions, each with options and one correct answer.',
      'A Question class stores text, options and correct_answer as attributes.',
      'An ask() method shows the question, collects an answer and returns True or False.',
      'The quiz loop goes through a list of Question objects and asks each one.',
    ],
    vocab: {
      'Quiz loop': 'A loop that asks every question in turn.',
      Attribute: 'Data stored in an object, like self.text.',
      'Test player': 'A classmate who tries your program to find bugs.',
    },
    handsOn: {
      intro: 'Plan your quiz.',
      activity: planner('Quiz plan', 'Fill in your plan.', [
        { label: 'Quiz topic', hint: 'e.g. Space, animals, Python' },
        { label: 'Question 1 (with options and answer)', hint: 'Which planet is biggest? a) Mars b) Jupiter c) Venus → b', long: true },
        { label: 'Questions 2–5', hint: 'One per line', long: true },
        { label: 'Attributes of my Question class', hint: 'text, options, correct_answer' },
      ]),
    },
    environment: py(
      'fp-38-quiz-part1.py',
      `# Week 38: Quiz project part 1
${QUIZ_CLASS}
${QUIZ_QUESTIONS}
for question in questions:
    if question.ask():
        print("Correct!")
    else:
        print("Not quite. The answer was", question.correct_answer)

# YOUR TURN: replace these with 5 questions on your own topic.
`,
      `# Week 38 solution: space quiz
${QUIZ_CLASS}
questions = [
    Question("Which planet is the biggest?", ["Mars", "Jupiter", "Venus"], "b"),
    Question("What is the Sun?", ["A star", "A planet", "A moon"], "a"),
    Question("Which planet has rings you can see?", ["Earth", "Mercury", "Saturn"], "c"),
    Question("How many moons does Earth have?", ["1", "2", "0"], "a"),
    Question("Which planet is called the red planet?", ["Mars", "Neptune", "Venus"], "a"),
]
for question in questions:
    print("Correct!" if question.ask() else "Not quite.")
`,
      'A working quiz that asks 5 questions and checks each answer.',
      { sampleInputs: ['a', 'c', 'b', 'a', 'a'] },
    ),
    challenge: {
      criteria: ['A Question class with text, options and correct_answer.', '5 questions on your topic.', 'A loop that asks each one and checks the answer.', 'Tested by a partner as the test player.'],
    },
    debug: {
      intro: 'Correct answers are marked wrong when the user types "A". Which line needs a fix?',
      activity: bug('Answer checking', 'Find the line.', ['answer = input("Your answer: ")', 'if answer == "a":', '    print("Correct!")'], 0, ['answer = input("Your answer: ").strip().lower()', 'answer = input("A")', 'answer = "a"'], '"A" is not equal to "a". Cleaning the answer with .strip().lower() accepts A, a and " a ".', true),
    },
    check: quiz([
      q('What does ask() return?', ['True or False', 'The question text', 'Nothing'], 0),
      q('Where are the questions stored?', ['In a list of Question objects', 'In one long string', 'In a comment'], 0),
      q('Why plan the questions first?', ['So coding focuses on the logic', 'Python needs a plan file', 'It is not useful'], 0),
    ]),
  },
  {
    week: 39,
    platform: 'python',
    activityLabel: 'Quiz project part 2: scoring + testing + presentation',
    hook: 'Your quiz works. Now let’s add a score, test it like a professional and show it off!',
    explain: [
      'Make score = 0 before the loop and add 1 for each correct answer.',
      'Print a final message: "You scored 4 out of 5!"',
      'Test twice: once with every answer right, once with a mix, and check the score each time.',
      'Make the closing message change with the score: if score == len(questions): "Perfect!"',
    ],
    vocab: {
      Score: 'A counter that tracks correct answers.',
      Counter: 'A variable that goes up by 1 each time something happens.',
      'Test case': 'A planned set of inputs and the result you expect.',
    },
    handsOn: {
      intro: 'Put the scoring code in order.',
      activity: order('Scoring', 'Arrange the lines.', ['score = 0', 'for question in questions:', '    if question.ask():', '        score = score + 1', 'print("You scored", score, "out of", len(questions))']),
    },
    environment: py(
      'fp-39-quiz-part2.py',
      `# Week 39: Quiz project part 2: scoring
${QUIZ_CLASS}
${QUIZ_QUESTIONS}
print("Welcome to the Python Quiz!")
score = 0
for question in questions:
    if question.ask():
        score = score + 1
print("You scored", score, "out of", len(questions))

# YOUR TURN: a closing message that changes with the score.
`,
      `${QUIZ_CLASS}
${QUIZ_QUESTIONS}
print("Welcome to the Python Quiz!")
score = 0
for question in questions:
    if question.ask():
        score = score + 1
        print("Correct!")
    else:
        print("Not quite.")
print("You scored " + str(score) + " out of " + str(len(questions)) + "!")
if score == len(questions):
    print("Perfect score: you are a quiz champion!")
elif score >= 3:
    print("Great job!")
else:
    print("Good try: play again to beat your score.")
`,
      'You scored 4 out of 5! (depends on your answers)',
      { sampleInputs: ['a', 'c', 'b', 'a', 'b'] },
    ),
    challenge: {
      criteria: ['A score that increases for each correct answer.', 'Final message: “You scored X out of Y”.', 'Tested twice (all correct, and a mix).', 'Presented to a partner or small group.'],
      activity: feedback('Peer review', 'Record feedback from your reviewers.', ['I liked the space questions!', 'Suggestion: tell me the right answer when I get one wrong.']),
    },
    debug: {
      intro: 'The score is always 0 or 1. Which line is in the wrong place?',
      activity: bug('Score reset', 'Find the line.', ['for question in questions:', '    score = 0', '    if question.ask():', '        score = score + 1', 'print(score)'], 1, ['score = 0  (before the loop)', '    score = 1', '    score = score - 1'], 'score is set back to 0 on every question. Create it once, before the loop.', true),
    },
    check: quiz([
      q('Where should score = 0 go?', ['Before the loop', 'Inside the loop', 'After the loop'], 0),
      q('Why test with all-correct answers?', ['To check the maximum score is right', 'It is not needed', 'To make it faster'], 0),
      q('len(questions) gives…', ['how many questions there are', 'the longest question', 'the score'], 0),
    ]),
  },
  {
    week: 40,
    platform: 'python',
    activityLabel: 'Python Lab (refactor a messy program) + rename the variables',
    hook: 'Code is read far more often than it is written. Today you learn to organise code the way professionals do.',
    explain: [
      'Group related things: imports at the top, then constants, then functions and classes, then the main program.',
      'Use descriptive names: total_price is clearer than tp or x.',
      'Comments and docstrings explain the why, not just the what. A docstring is a "triple-quoted" note at the start of a function.',
      'Clean code helps teammates and future-you understand it quickly.',
    ],
    vocab: {
      Refactor: 'Improve how code is written without changing what it does.',
      Docstring: 'A description in triple quotes at the start of a function or class.',
      Constant: 'A value that does not change, written in CAPITALS by convention.',
      Readable: 'Easy for people to understand.',
    },
    handsOn: {
      intro: 'Match each unclear name to a clearer one.',
      activity: match('Rename the variables', 'Pick the clearer name.', [
        ['x = 9.99', 'ticket_price = 9.99'],
        ['n = 4', 'number_of_tickets = 4'],
        ['t = x * n', 'total = ticket_price * number_of_tickets'],
        ['d = 0.1', 'GROUP_DISCOUNT = 0.1'],
        ['f(s)', 'print_receipt(student)'],
      ], 'Unclear', 'Clear'),
    },
    environment: py(
      'fp-40-clean-code.py',
      `# Week 40: Organising code the professional way (already cleaned up)
"""Ticket shop: works out the total price for a booking."""

# ---- Constants ----
TICKET_PRICE = 10
GROUP_SIZE = 4
GROUP_DISCOUNT = 0.10


# ---- Functions ----
def total_price(number_of_tickets):
    """Return the total, with 10% off for groups of 4 or more."""
    total = TICKET_PRICE * number_of_tickets
    if number_of_tickets >= GROUP_SIZE:
        total = total * (1 - GROUP_DISCOUNT)
    return total


# ---- Main program ----
print("2 tickets:", total_price(2))
print("5 tickets:", total_price(5))

# YOUR TURN: reorganise your Quiz Project the same way:
# constants, class, then the main quiz loop, with clear names and comments.
`,
      `"""Week 40 solution: a cleaned-up mini quiz."""

# ---- Constants ----
PASS_MARK = 2


# ---- Classes ----
class Question:
    """One multiple-choice question."""

    def __init__(self, text, correct_answer):
        self.text = text
        self.correct_answer = correct_answer

    def is_correct(self, answer):
        """True if the answer matches, ignoring case and spaces."""
        return answer.strip().lower() == self.correct_answer


# ---- Main program ----
questions = [Question("2 + 2 = ? (a) 4 (b) 5", "a"), Question("Python keyword for functions? (a) fun (b) def", "b")]
answers = ["a", "B"]
score = sum(1 for q, a in zip(questions, answers) if q.is_correct(a))
print("Score:", score, "- pass" if score >= PASS_MARK else "- try again")
`,
      'The same working program, now clearly readable and logically structured.',
    ),
    challenge: {
      criteria: ['Your Quiz Project reorganised into clear sections.', 'At least 5 names made clearer.', 'Helpful comments and at least one docstring.', 'Peer review: one readability suggestion from a classmate.'],
    },
    debug: {
      intro: 'This messy line works but is hard to read. Which rewrite is clearest?',
      activity: bug('Messy line', 'Which line is the messy one?', ['TICKET_PRICE = 10', 'def f(a,b):return a*b*.9 if a>=4 else a*b', 'print(f(5, TICKET_PRICE))'], 1, ['def total_price(tickets, price): …  (with clear names, a docstring and if/else on separate lines)', 'def F(A,B):return A*B', 'def f(a, b): return 0'], 'Short names and one long line hide what the code does. Clear names and separate lines make it obvious.', true),
    },
    check: quiz([
      q('What does a docstring do?', ['Describes what a function does', 'Makes code run faster', 'Hides code'], 0),
      q('Where do imports usually go?', ['At the top', 'At the bottom', 'Inside every function'], 0),
      q('Refactoring changes…', ['how code is written, not what it does', 'what the program does', 'nothing'], 0),
    ]),
  },
  {
    week: 41,
    platform: 'python',
    activityLabel: 'Python Lab (formula functions) + formula to code matching',
    hook: 'Every maths formula you learn at school can become a Python function that never makes a calculation mistake.',
    explain: [
      'Rewrite the formula with Python operators: πr² becomes math.pi * r ** 2.',
      'Put each formula in a function so you can reuse it: def circle_area(radius):',
      'Precedence still matters: C * 9 / 5 + 32 works because * and / happen before +.',
      'Clear names (radius, length, celsius) make formulas easy to check.',
    ],
    vocab: {
      Formula: 'A rule written with symbols, like A = πr².',
      'math.pi': 'The value of π (3.14159…).',
      Radius: 'Distance from the centre of a circle to its edge.',
      Interest: 'Extra money earned on savings.',
    },
    handsOn: {
      intro: 'Match each formula to its Python code.',
      activity: match('Formula to code', 'Match the formula to the code.', [
        ['Area of a circle: πr²', 'math.pi * r ** 2'],
        ['Fahrenheit: C × 9/5 + 32', 'c * 9 / 5 + 32'],
        ['Rectangle perimeter: 2(l + w)', '2 * (l + w)'],
        ['Triangle area: ½ × b × h', '0.5 * b * h'],
      ], 'Formula', 'Code'),
    },
    environment: py(
      'fp-41-formulas.py',
      `# Week 41: Turning formulas into code
import math

def circle_area(radius):
    return math.pi * radius ** 2

def celsius_to_fahrenheit(celsius):
    return celsius * 9 / 5 + 32

def rectangle_perimeter(length, width):
    return 2 * (length + width)

print(circle_area(5))
print(celsius_to_fahrenheit(100))
print(rectangle_perimeter(4, 3))

# YOUR TURN: write triangle_area(base, height) and
# simple_interest(principal, rate, years), and test each with 2 sets of values.
`,
      `import math

def triangle_area(base, height):
    return 0.5 * base * height

def simple_interest(principal, rate, years):
    return principal * rate / 100 * years

print(triangle_area(10, 4), triangle_area(7, 3))
print(simple_interest(1000, 5, 2), simple_interest(250, 4, 3))
print(round(math.pi * 3 ** 2, 2))
`,
      '78.53981633974483: the area of a circle with radius 5.',
    ),
    challenge: {
      criteria: ['Functions for 2 more school formulas.', 'Each tested with 2 sets of values.', 'One result checked by hand.'],
    },
    debug: {
      intro: 'This gives 1.8 × (37 + 32) instead of the right answer. Which line is wrong?',
      activity: bug('Formula precedence', 'Find the line.', ['def to_fahrenheit(c):', '    return 9 / 5 * (c + 32)', 'print(to_fahrenheit(37))'], 1, ['    return c * 9 / 5 + 32', '    return (c * 9) / (5 + 32)', '    return c + 32 * 9 / 5'], 'The formula multiplies C first and adds 32 last. The brackets made Python add 32 first.', true),
    },
    check: quiz([
      q('How do you write r² in Python?', ['r ** 2', 'r ^ 2', 'r2'], 0),
      q('What is celsius_to_fahrenheit(0)?', ['32.0', '0', '-32'], 0),
      q('Why put formulas in functions?', ['To reuse them with any values', 'To make them slower', 'Python requires it'], 0),
    ]),
  },
  {
    week: 42,
    platform: 'python',
    activityLabel: 'Mini project: Polygon Area Calculator (menu + one function per shape)',
    hook: 'Build a calculator that works out the area of four shapes, and checks itself against your own maths.',
    explain: [
      'Plan the shapes and formulas: square s², rectangle l × w, triangle ½ × b × h, circle πr².',
      'Write one function per shape.',
      'Ask which shape the user wants, ask for its measurements, then call the matching function.',
      'Cross-check at least one answer by hand.',
    ],
    vocab: {
      Polygon: 'A flat shape with straight sides.',
      Area: 'The amount of space inside a shape, in square units.',
      Trapezoid: 'A four-sided shape with one pair of parallel sides.',
    },
    handsOn: {
      intro: 'Work out the areas by hand first.',
      activity: mc('Area check', 'Calculate.', [
        q('Square with side 6', ['36', '24', '12'], 0),
        q('Triangle, base 10, height 4', ['20', '40', '14'], 0),
        q('Rectangle 7 × 3', ['21', '20', '10'], 0),
      ]),
    },
    environment: py(
      'fp-42-polygon-area.py',
      `# Week 42: Polygon Area Calculator
import math

def square_area(side):
    return side ** 2

def rectangle_area(length, width):
    return length * width

def triangle_area(base, height):
    return 0.5 * base * height

def circle_area(radius):
    return math.pi * radius ** 2

shape = input("Shape (square/rectangle/triangle/circle): ").lower()
if shape == "square":
    print("Area:", square_area(float(input("Side: "))))
elif shape == "rectangle":
    print("Area:", rectangle_area(float(input("Length: ")), float(input("Width: "))))
elif shape == "triangle":
    print("Area:", triangle_area(float(input("Base: ")), float(input("Height: "))))
elif shape == "circle":
    print("Area:", round(circle_area(float(input("Radius: "))), 2))
else:
    print("Sorry, I don't know that shape.")

# YOUR TURN: add a trapezoid: (a + b) / 2 * height.
`,
      `import math

def trapezoid_area(a, b, height):
    return (a + b) / 2 * height

def parallelogram_area(base, height):
    return base * height

shape = input("Shape (trapezoid/parallelogram/circle): ").lower()
if shape == "trapezoid":
    print("Area:", trapezoid_area(float(input("Side a: ")), float(input("Side b: ")), float(input("Height: "))))
elif shape == "parallelogram":
    print("Area:", parallelogram_area(float(input("Base: ")), float(input("Height: "))))
elif shape == "circle":
    print("Area:", round(math.pi * float(input("Radius: ")) ** 2, 2))
else:
    print("Unknown shape")
`,
      'The correct area for whichever shape you choose.',
      { sampleInputs: ['triangle', '10', '4'] },
    ),
    challenge: {
      criteria: ['At least 4 shapes, one function each.', 'A menu chooses the shape.', 'Every shape tested and one checked by hand.', 'Bonus: trapezoid or parallelogram.'],
    },
    debug: {
      intro: 'The triangle area is twice too big. Which line?',
      activity: bug('Triangle bug', 'Find the line.', ['def triangle_area(base, height):', '    return base * height', 'print(triangle_area(10, 4))'], 1, ['    return 0.5 * base * height', '    return base + height', '    return base * height * 2'], 'A triangle is half of a rectangle, so multiply by 0.5.', true),
    },
    check: quiz([
      q('Area of a circle with radius 1?', ['about 3.14', '1', '2'], 0),
      q('Which shape uses (a + b) / 2 × h?', ['Trapezoid', 'Square', 'Circle'], 0),
      q('Why one function per shape?', ['Each formula is clear and testable', 'It is required', 'To use more memory'], 0),
    ]),
  },
  {
    week: 43,
    platform: 'python',
    activityLabel: 'Mini project: Currency Converter (dictionary of fixed teaching rates)',
    adaptation: CURRENCY_NOTE,
    hook: 'Going on holiday? Build a converter that turns dollars into euros, rupees and pounds, using a dictionary.',
    explain: [
      'Store rates in a dictionary: rates = {"USD": 1, "EUR": 0.92, "INR": 83.1}. Each value says how much 1 USD is worth.',
      'To convert: first turn the amount into USD (amount / rates[from]), then into the target (× rates[to]).',
      'The rates here are fixed teaching values (static), not live prices: real rates change every day.',
      'Check one conversion by hand to be sure the code is right.',
    ],
    vocab: {
      'Exchange rate': 'How much one currency is worth in another.',
      Currency: 'Money used in a country, like USD or EUR.',
      'Static data': 'Values written into the program that do not update by themselves.',
      Key: 'The label used to look up a value in a dictionary.',
    },
    handsOn: {
      intro: 'With 1 USD = 0.92 EUR = 83.1 INR, work these out.',
      activity: mc('Convert by hand', 'Calculate.', [
        q('10 USD in EUR', ['9.2', '10.92', '92'], 0),
        q('2 USD in INR', ['166.2', '83.1', '41.55'], 0),
        q('92 EUR in USD', ['100', '84.64', '92'], 0, '92 / 0.92 = 100.'),
      ]),
    },
    environment: py(
      'fp-43-currency.py',
      `# Week 43: Currency Converter
${RATES}
amount = float(input("Amount: "))
from_currency = input("From (USD/EUR/INR/GBP): ").upper()
to_currency = input("To (USD/EUR/INR/GBP): ").upper()

in_usd = amount / rates[from_currency]
result = in_usd * rates[to_currency]
print(amount, from_currency, "=", round(result, 2), to_currency)

# YOUR TURN: add a 4th/5th currency your teacher gives you (e.g. "JPY": 150)
# and test converting to and from it.
`,
      `${RATES.replace('"GBP": 0.79}', '"GBP": 0.79, "JPY": 150.0}')}
def convert(amount, from_currency, to_currency):
    return amount / rates[from_currency] * rates[to_currency]

print("100 USD in JPY:", round(convert(100, "USD", "JPY"), 2))
print("15000 JPY in EUR:", round(convert(15000, "JPY", "EUR"), 2))
amount = float(input("Amount: "))
print(round(convert(amount, input("From: ").upper(), input("To: ").upper()), 2))
`,
      'e.g. 10.0 USD = 9.2 EUR (with the fixed teaching rates).',
      { sampleInputs: ['10', 'usd', 'eur'] },
    ),
    challenge: {
      criteria: ['Rates stored in a dictionary (fixed teaching values).', 'Converts between any two listed currencies.', 'Tested with 3 pairs; one checked by hand.', 'A 4th currency added.'],
    },
    debug: {
      intro: 'Typing "eur" crashes with a KeyError. Which line needs a fix?',
      activity: bug('KeyError', 'Find the line.', ['rates = {"USD": 1, "EUR": 0.92}', 'code = input("Currency: ")', 'print(rates[code])'], 1, ['code = input("Currency: ").upper()', 'code = "eur"', 'code = input("Currency: ").lower()'], 'The keys are uppercase ("EUR"). Converting the input with .upper() makes "eur" match.', true),
    },
    check: quiz([
      q('rates["EUR"] looks up…', ['the value for the key "EUR"', 'the first item', 'every currency'], 0),
      q('Are these rates live?', ['No: they are fixed teaching values', 'Yes, they update every second', 'Only on weekdays'], 0),
      q('5 USD at 0.79 GBP per USD is…', ['3.95 GBP', '5.79 GBP', '6.33 GBP'], 0),
    ]),
  },
  {
    week: 44,
    platform: 'revision',
    activityLabel: 'Showcase and peer review: gallery walk with test checklists',
    hook: 'Gallery walk! Today you test classmates’ calculators and they test yours. Good feedback makes everyone’s code better.',
    explain: [
      'Recap: turning formulas into functions, and looking values up in dictionaries.',
      'Code cleanliness: comments, clear variable names and a tidy structure.',
      'Feedback is kind, specific and helpful: one compliment and one suggestion.',
      'Bonus: combine both calculators into one menu-driven program.',
    ],
    vocab: {
      'Gallery walk': 'Moving around the room to try everyone’s projects.',
      'Constructive feedback': 'Kind, specific advice that helps someone improve.',
      'Peer testing': 'Classmates testing each other’s programs.',
    },
    handsOn: {
      intro: 'Test a partner’s calculators with this checklist.',
      activity: checklist('Peer test checklist', 'Tick each test you ran.', ['Polygon: tested 3 shapes', 'Polygon: one result checked by hand', 'Currency: tested 2 currency pairs', 'Currency: tried an unknown currency code', 'Noted any bugs I found', 'Gave one compliment and one suggestion']),
    },
    environment: py(
      'fp-44-combined-calculator.py',
      `# Week 44 bonus: both calculators in one menu
import math
${RATES}
def circle_area(radius):
    return math.pi * radius ** 2

def convert(amount, a, b):
    return amount / rates[a] * rates[b]

choice = input("1 Circle area  2 Currency: ")
if choice == "1":
    print(round(circle_area(float(input("Radius: "))), 2))
elif choice == "2":
    print(round(convert(float(input("Amount: ")), input("From: ").upper(), input("To: ").upper()), 2))
else:
    print("Choose 1 or 2")
`,
      `import math
rates = {"USD": 1.0, "EUR": 0.92, "INR": 83.1, "GBP": 0.79}

def circle_area(radius):
    return math.pi * radius ** 2

def rectangle_area(length, width):
    return length * width

def convert(amount, a, b):
    return amount / rates[a] * rates[b]

while True:
    choice = input("1 Circle  2 Rectangle  3 Currency  4 Quit: ")
    if choice == "1":
        print(round(circle_area(float(input("Radius: "))), 2))
    elif choice == "2":
        print(rectangle_area(float(input("Length: ")), float(input("Width: "))))
    elif choice == "3":
        a = input("From: ").upper()
        b = input("To: ").upper()
        if a in rates and b in rates:
            print(round(convert(float(input("Amount: ")), a, b), 2))
        else:
            print("Unknown currency")
    elif choice == "4":
        break
`,
      'Two polished calculator projects (and a bonus combined menu).',
      { sampleInputs: ['1', '2', '4'] },
    ),
    challenge: {
      task: 'Add helpful comments to both calculators, fix bugs found in peer testing and rate your own project on clarity and completeness.',
      criteria: ['Both projects commented.', 'Bugs from peer testing fixed.', 'Self-rating with the checklist.', 'Feedback given to at least 2 classmates.'],
      activity: feedback('Feedback I received', 'Record the feedback from the gallery walk.', ['Compliment: the menu is really clear.', 'Suggestion: round the currency result to 2 decimals.']),
    },
    debug: {
      intro: 'Which piece of feedback is most helpful?',
      activity: bug('Helpful feedback', 'Find the least helpful feedback.', ['“Your circle area is right; maybe round it to 2 decimals.”', '“It crashed when I typed eur in lowercase: try .upper().”', '“It’s bad.”'], 2, ['“The menu is clear; add a Quit option so I can stop.”', '“Meh.”', '“Make it better.”'], '“It’s bad” is not specific and does not help. Good feedback says what works and what exactly to try.'),
    },
    check: quiz([
      q('Good feedback is…', ['kind, specific and helpful', 'short and harsh', 'only compliments'], 0),
      q('Why test someone else’s program?', ['Fresh eyes find hidden bugs', 'To copy it', 'It is not useful'], 0),
      q('Which input is a good edge case for the currency converter?', ['An unknown currency code', '10 USD', 'Any normal number'], 0),
    ]),
  },
  {
    week: 45,
    platform: 'python',
    activityLabel: 'Mini project: Age Calculator (input validation + birthday stretch goal)',
    hook: 'How many days of adventures have you had? Build an age calculator and find out.',
    explain: [
      'age = current_year − birth_year. datetime.date.today().year gives the current year.',
      'Ask for the birth year with int(input()).',
      'Test an invalid input like "twenty": int() raises a ValueError. Use .isdigit() to check first.',
      'Stretch goal: compare birth month with the current month to see if the birthday has happened yet.',
    ],
    vocab: {
      datetime: 'A built-in module for dates and times.',
      Validation: 'Checking input is sensible before using it.',
      'isdigit()': 'True if a string contains only digits.',
      ValueError: 'The error when a value cannot be converted, like int("twenty").',
    },
    handsOn: {
      intro: 'If this year is 2026, work out the ages.',
      activity: mc('Age check', 'Calculate.', [
        q('Born in 2015', ['11', '12', '10'], 0),
        q('Born in 1990', ['36', '35', '46'], 0),
        q('Days in 10 years (ignoring leap years)', ['3650', '365', '1000'], 0),
      ]),
    },
    environment: py(
      'fp-45-age-calculator.py',
      `# Week 45: Age Calculator
import datetime

current_year = datetime.date.today().year
text = input("What year were you born? ")
if text.isdigit():
    birth_year = int(text)
    age = current_year - birth_year
    print("You are about", age, "years old.")
    print("That is roughly", age * 365, "days of adventures!")
else:
    print("Please type the year with digits, like 2015.")

# YOUR TURN (stretch): ask for birth month too, and say whether
# the birthday has happened yet this year.
`,
      `import datetime

today = datetime.date.today()
birth_year = int(input("Birth year: "))
birth_month = int(input("Birth month (1-12): "))
age = today.year - birth_year
if birth_month > today.month:
    age = age - 1
    print("Your birthday is still to come this year.")
else:
    print("You have had your birthday this year (or it is this month!).")
print("You are", age, "years old.")
`,
      'You are about 11 years old. That is roughly 4015 days of adventures!',
      { sampleInputs: ['2015', '6'] },
    ),
    challenge: {
      criteria: ['Asks for the birth year and calculates the age.', 'Prints a fun message.', 'Handles invalid input (text instead of a number).', 'Bonus: birthday-this-year check.'],
    },
    debug: {
      intro: 'Typing “twenty” crashes the program. Which line needs a check before it?',
      activity: bug('Invalid input', 'Find the line.', ['text = input("Birth year: ")', 'year = int(text)', 'print(2026 - year)'], 1, ['year = int(text) if text.isdigit() else 0', 'year = text', 'year = int("text")'], 'int("twenty") raises a ValueError. Check text.isdigit() first and show a friendly message.', true),
    },
    check: quiz([
      q('Which module gives today’s date?', ['datetime', 'random', 'math'], 0),
      q('"2015".isdigit() is…', ['True', 'False', 'an error'], 0),
      q('Why check input first?', ['So the program does not crash on bad input', 'To make it slower', 'Python requires it'], 0),
    ]),
  },
  {
    week: 46,
    platform: 'python',
    activityLabel: 'Mini project: Decimal-to-Binary Converter + binary bit builder',
    hook: 'Back to Week 2! Now your program can do the binary conversions for you, and you will check it by hand.',
    explain: [
      'bin(10) gives "0b1010". Slice off the "0b" with bin(10)[2:] to get "1010".',
      'The divide-by-2 method: divide by 2, write down the remainder, repeat with the answer until 0, then read the remainders backwards.',
      'Test 0 and 255: 0 → 0 and 255 → 11111111 (8 ones).',
      'int("1010", 2) converts binary back to decimal.',
    ],
    vocab: {
      'bin()': 'Converts a number to a binary string starting with 0b.',
      'Divide-by-2 method': 'Repeated division by 2, keeping the remainders.',
      Remainder: 'What is left after dividing (n % 2).',
      'Base 2': 'Another name for binary.',
    },
    handsOn: {
      intro: 'Warm-up: build these numbers with the bits.',
      activity: { type: 'binary', title: 'Binary warm-up', prompt: 'Make each number.', targets: [{ value: 10 }, { value: 42 }, { value: 100 }, { value: 255 }] },
    },
    environment: py(
      'fp-46-decimal-to-binary.py',
      `# Week 46: Decimal-to-Binary Converter
number = int(input("Enter a whole number (0-255): "))
binary = bin(number)[2:]          # remove the '0b' at the start
print(number, "in binary is", binary)
print("As a full byte:", binary.zfill(8))

# The divide-by-2 method, step by step
n = number
remainders = ""
while n > 0:
    print(n, "÷ 2 =", n // 2, "remainder", n % 2)
    remainders = str(n % 2) + remainders
    n = n // 2
print("Read the remainders backwards:", remainders or "0")

# YOUR TURN: convert 5 numbers, then check one by hand.
`,
      `def to_binary(n):
    if n == 0:
        return "0"
    digits = ""
    while n > 0:
        digits = str(n % 2) + digits
        n = n // 2
    return digits

for number in [0, 5, 42, 100, 255]:
    mine = to_binary(number)
    print(number, "->", mine, "matches bin():", mine == bin(number)[2:])
print("Back to decimal:", int("101010", 2))
`,
      '42 in binary is 101010, shown with each divide-by-2 step.',
      { sampleInputs: ['42'] },
    ),
    challenge: {
      criteria: ['Converts a number to binary with bin() and removes "0b".', 'Tested with 0 and 255.', '5 numbers converted.', 'One worked out by hand with the divide-by-2 method.'],
    },
    debug: {
      intro: 'This prints 0b101 instead of 101. Which line needs a slice?',
      activity: bug('0b prefix', 'Find the line.', ['n = 5', 'result = bin(n)', 'print(result)'], 1, ['result = bin(n)[2:]', 'result = bin(n)[0:2]', 'result = n[2:]'], 'bin() adds "0b" at the start. Slicing [2:] keeps everything after it.', true),
    },
    check: quiz([
      q('bin(8)[2:] is…', ['1000', '0b1000', '8'], 0),
      q('255 in binary is…', ['11111111', '10000000', '255'], 0),
      q('In the divide-by-2 method, the remainders are read…', ['backwards (last to first)', 'forwards', 'only the first one'], 0),
    ]),
  },
  {
    week: 47,
    platform: 'python',
    activityLabel: 'Refactor the Currency Converter: validation + formatting (before/after)',
    adaptation: CURRENCY_NOTE,
    hook: 'Professional programmers often return to old code to make it better. Today your Week 43 converter gets an upgrade.',
    explain: [
      'Review your old code and choose 2 things to improve: more currencies, nicer output or input validation.',
      'Validation: if from_currency not in rates: print a friendly message instead of crashing.',
      'Formatting: round(result, 2) or "{:.2f}".format(result) shows exactly 2 decimal places.',
      'Test a valid conversion, an invalid code and a decimal amount.',
    ],
    vocab: {
      Refactor: 'Improve code without changing what it is for.',
      Validation: 'Checking input before using it.',
      '"{:.2f}"': 'A format that shows a number with 2 decimal places.',
      Robust: 'Does not crash on unexpected input.',
    },
    handsOn: {
      intro: 'Which version is better?',
      activity: sort('Before or after?', 'Sort each line into the old or improved version.', ['Before (Week 43)', 'After (improved)'], [
        ['print(rates[code])', 0],
        ['if code in rates: … else: print("Unknown currency")', 1],
        ['print(result)  # 9.200000000001', 0],
        ['print("{:.2f}".format(result))', 1],
        ['amount = float(input())  # crashes on "ten"', 0],
      ]),
    },
    environment: py(
      'fp-47-currency-v2.py',
      `# Week 47: Currency Converter v2
${RATES}
def convert(amount, from_currency, to_currency):
    return amount / rates[from_currency] * rates[to_currency]

amount = float(input("Amount: "))
from_currency = input("From: ").strip().upper()
to_currency = input("To: ").strip().upper()

if from_currency not in rates or to_currency not in rates:
    print("Sorry, I only know:", ", ".join(rates))
else:
    result = convert(amount, from_currency, to_currency)
    print("{:.2f} {} = {:.2f} {}".format(amount, from_currency, result, to_currency))

# YOUR TURN: also handle an amount that is not a number (hint: try/except
# ValueError, or check the text first).
`,
      `rates = {"USD": 1.0, "EUR": 0.92, "INR": 83.1, "GBP": 0.79}

def convert(amount, from_currency, to_currency):
    return amount / rates[from_currency] * rates[to_currency]

def ask_amount():
    while True:
        text = input("Amount: ")
        try:
            return float(text)
        except ValueError:
            print("Please type a number, like 12.50")

amount = ask_amount()
a = input("From: ").strip().upper()
b = input("To: ").strip().upper()
if a in rates and b in rates:
    print("{:.2f} {} = {:.2f} {}".format(amount, a, convert(amount, a, b), b))
else:
    print("Unknown currency. Choose from:", ", ".join(rates))
`,
      '12.50 USD = 11.50 EUR, and a friendly message for an unknown code.',
      { sampleInputs: ['12.5', 'usd', 'eur'] },
    ),
    challenge: {
      criteria: ['Two real improvements made.', 'Unknown currency codes give a friendly message.', 'Results shown with 2 decimal places.', '3–4 sentences: what you improved and what you would do next.'],
    },
    debug: {
      intro: 'This prints 9.200000000000001. Which line should change?',
      activity: bug('Messy decimals', 'Find the line.', ['result = 10 * 0.92', 'print(result)'], 1, ['print(round(result, 2))', 'print(int(result))', 'print(result * 100)'], 'Computers store some decimals slightly inaccurately. round(result, 2) shows a clean money value.', true),
    },
    check: quiz([
      q('"{:.2f}".format(3.14159) gives…', ['3.14', '3.1', '3'], 0),
      q('How do you check a key exists in a dictionary?', ['if key in rates:', 'if rates.key:', 'if key == rates:'], 0),
      q('Refactoring old code is…', ['a normal professional skill', 'cheating', 'never needed'], 0),
    ]),
  },
  {
    week: 48,
    platform: 'revision',
    activityLabel: 'Grade 3 showcase: code-quality checklist + project summary + presentation',
    hook: 'Grade 3 Showcase Day! Choose your favourite project, polish it and present it like a real developer.',
    explain: [
      'Grade 3 recap: VS Code, Git/GitHub, OOP, the Quiz Project and the formula calculators.',
      'Code-quality checklist: comments, clear names, no leftover errors or test lines.',
      'Presentation: what it does → how it works → a live demo → one challenge you overcame.',
      'Final commit: save your chosen project with a clear message (in the Git simulator or with an adult on GitHub).',
    ],
    vocab: {
      Showcase: 'An event where you present your best work.',
      Portfolio: 'A collection of your best projects.',
      'Code quality': 'How clean, clear and correct code is.',
    },
    handsOn: {
      intro: 'Check your chosen project against the code-quality checklist.',
      activity: checklist('Code-quality checklist', 'Tick each item for your chosen project.', ['It runs without errors', 'Variable and function names are clear', 'Comments explain the tricky parts', 'No leftover test or debug lines', 'It handles at least one unusual input', 'Final commit made with a clear message', 'Practised presenting it to a partner']),
    },
    challenge: {
      task: 'Choose your favourite Grade 3 project, add one final feature, write a 1-page summary and present it to the class.',
      criteria: ['One final polish or feature added.', 'A 1-page summary: what it does and how it works.', 'Presented with a live demo.', 'Written feedback given to 2 classmates.'],
      activity: planner('Project summary', 'Your 1-page summary (kept in this browser; download or copy it to share).', [
        { label: 'Project name', hint: 'e.g. Space Quiz' },
        { label: 'What it does', hint: 'One or two sentences', long: true },
        { label: 'How it works', hint: 'Classes, functions, loops, dictionaries…', long: true },
        { label: 'One challenge I overcame', hint: 'A bug or a tricky part', long: true },
      ]),
    },
    debug: {
      intro: 'Which line should be removed before presenting?',
      activity: bug('Leftover debug line', 'Find the leftover test line.', ['score = 0', 'print("DEBUG score is", score)', 'for q in questions:', '    score = score + q.check()'], 1, ['(delete the DEBUG line)', 'print("DEBUG")', 'score = "DEBUG"'], 'Debug prints are useful while building, but should be removed (or commented out) in the finished version.', true),
    },
    check: quiz([
      q('A good presentation order is…', ['what it does → how it works → demo → challenge', 'demo only', 'challenge → nothing else'], 0),
      q('Which shows code quality?', ['Clear names and helpful comments', 'Very short names', 'No testing'], 0),
      q('What is a portfolio?', ['A collection of your best projects', 'A type of loop', 'A Python module'], 0),
    ]),
  },
];

