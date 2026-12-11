/**
 * Child-facing wording for lessons whose curriculum text is written for the
 * teacher (see src/lessons/childView.ts). Only the default child view uses it;
 * the original PDF wording is unchanged in the lesson's "For Teachers" section.
 * Every lesson is checked by tests/curriculum/child-view.test.ts.
 */
import type { ChildOverride } from '../src/courses/types';

export const CHILD_VIEW: Record<string, ChildOverride> = {
  'foundation/week-01': {
    guided: {
      intro: 'See input → process → output happen with a calculator app.',
      steps: [
        'List 5 hardware parts and 5 software examples you can think of.',
        'Open a calculator app (on a phone, tablet or computer).',
        'Type an input, for example 12+8.',
        'Watch the processed output appear on the screen: 20.',
      ],
    },
    extension: 'Think about it: is the internet hardware or software? (Hint: it is both: cables and computers, plus the programs that send data.)',
  },
  'foundation/week-02': {
    guided: {
      intro: 'Turn your initials into binary using a lookup chart.',
      steps: ['Pick short initials, for example AI.', 'Look up each letter’s binary code on the chart.', 'Write down the full binary string: AI becomes 01000001 01001001.'],
    },
  },
  'foundation/week-03': {
    guided: {
      intro: 'Look at three short programs that all show the words Hello World.',
      steps: [
        'Read the Python version in the example below.',
        'Picture the same thing in Scratch: a “say Hello World” block.',
        'In plain words (pseudocode) it is: show the words Hello World.',
        'Spot what is the same in all three, and what looks different.',
      ],
    },
  },
  'foundation/week-04': {
    guided: {
      intro: 'Follow one line of code on its whole journey, from typing to output.',
      steps: [
        'Write: you type print(\'Welcome to coding!\') in the editor.',
        'Translate: Python turns your line into instructions the computer understands.',
        'Execute: the computer carries out the instructions.',
        'Output: Welcome to coding! appears on the screen. Press “Run This” on the example to see it.',
      ],
    },
  },
  'foundation/week-05': {
    objectives: [
      'Find out why so many people use Python, then write and run your very first line of code in the Python Lab.',
      'By the end, you can write a print() statement and run your first Python program in the Python Lab.',
    ],
    guided: {
      intro: 'Write and run your first Python command in the Python Lab on this page.',
      steps: [
        'Scroll down to the Python Lab in the “Make” part of this lesson (or press “Run This” on the example below).',
        'Type print("Hello, I am a coder!") in the editor.',
        'Press the green ▶ Run button and watch Hello, I am a coder! appear in the Output box.',
      ],
    },
  },
  'foundation/week-09': {
    hook: 'One variable holds one value. But what about everyone in your class, or all your games? Python has four ways to keep many values together.',
  },
  'foundation/week-12': {
    extension:
      'Extra practice: predict the answers to 5 mystery expressions before you run them; fix a “broken” formula by adding parentheses in the right place; race a friend: work out an expression in your head, then check it with Python.',
  },
  'foundation/week-16': {
    guided: {
      intro: 'Build it step by step (plan first, then code):',
      steps: [
        'Choose a simple math problem to solve (even/odd checker, multiplication table generator, or number guessing helper).',
        'Plan the logic on paper first: what inputs are needed, what decisions or loops are required.',
        'Write the Python program step by step in the Python Lab, pressing ▶ Run after each small addition.',
      ],
    },
  },
  'foundation/week-17': {
    extension:
      'More practice: write a program using at least 2 data types and 1 list; work out 3 operator-precedence expressions by hand, then check them in the Python Lab; explain in one sentence what a variable is, to a partner.',
  },
  'foundation/week-28': {
    extension:
      'More practice: go back over your own Week 27 answers and correct them (ask your teacher if you get stuck); practise 3 “tricky topic” problems that you choose; write one sentence: “One thing I’m proud of from Grade 1–2 so far is…”.',
  },
  'foundation/week-33': {
    objectives: [
      'Get to know VS Code, the editor many programmers use, and write and run your first Python file.',
      'By the end, you can create a first .py file, run it, and know how VS Code runs the same file on a computer.',
    ],
    explain: [
      'So far your code has run inside a web page: CodeLab’s Python Lab needs no install.',
      'Programmers also use a local setup: an editor such as VS Code installed on their own computer, with Python installed too.',
      'A .py file is just a text file of Python code. The same file runs in Python Lab and in VS Code.',
    ],
    extension:
      'Extra practice: create and run 2 more small .py files with different print statements; with an adult, look at the VS Code window: file explorer, editor and terminal; compare running the same code in Python Lab and in VS Code.',
  },
  'foundation/week-36': {
    extension:
      'Extra practice: create a second Pet object (for example a cat) from the same class; add a new attribute (age) to the Pet class; think of other real things you could describe with a class (Car, Student, Book).',
  },
  'foundation/week-37': {
    extension:
      'Extra practice: list 3 advantages of the OOP version over the messy version; add a 4th student object to the list and check the loop still works; think about it: what everyday system could you describe with classes and objects?',
  },
  'advanced/week-24': {
    explain: [
      'Focus: all of Module 1: functions, modules, data structures, files, exceptions, algorithms, testing and project structure.',
      'Practical test: a small modular program that processes a dataset, sorts and searches it and handles invalid data.',
      'Live coding challenge: implement and explain a new algorithm task, tracing one example step by step on paper.',
      'Debugging task: repair a multi-file program with 5 planted bugs, including a failing test. The Python Lab starter below recreates it.',
    ],
    criteria: [
      'All planted bugs repaired and every test passing (explain which bug caused which failure).',
      'Practical test: a modular program that processes, sorts and searches a dataset and handles invalid data.',
      'Live challenge: a new algorithm task traced step by step on paper.',
      'Rubric self-score completed.',
    ],
    extension: 'Live coding challenge: implement a new algorithm task and explain it, tracing one example step by step on paper.',
  },
  'advanced/week-77': {
    guided: {
      intro: 'Analyse a dataset of study habits and marks: find averages by group and the top 5 rows.',
      steps: [
        'Open the Python Lab below: the sample data is already in the starter program.',
        'Inspect the shape, the columns and the type of each column.',
        'Filter rows using conditions.',
        'Group the rows by category and work out each group’s average.',
        'Write a comment summarising 3 findings.',
      ],
    },
  },
  'advanced/week-86': {
    expected: 'A regression line drawn through the data, and an error value (MAE) that you can explain.',
  },
};
