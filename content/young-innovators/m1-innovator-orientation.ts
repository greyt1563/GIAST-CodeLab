import type { LessonContent } from '../../src/courses/types';
import { bug, match, mc, order, pattern, q, quiz, sort, tf, world } from '../helpers';

/** Young Innovators Module 1: Innovator Orientation (Weeks 1–6). Source: Young Innovators PDF pages 14–19. */
export const lessons: LessonContent[] = [
  {
    week: 1,
    platform: 'unplugged-digital',
    activityLabel: 'Matching (problem and invention) + ordering + planner',
    adaptation: 'The diagnostic board and printed charter are replaced by on-screen activities and a private planner saved only in this browser.',
    explain: [
      'An innovator is someone who notices a problem and builds something new to solve it. Today you switch from playing with technology to creating it.',
      'Computational thinking is a set of thinking tools: breaking problems into parts, spotting patterns, ignoring unimportant details and writing clear step-by-step instructions.',
      'Every invention has a purpose. A pet feeder timer solves "we forget to feed the cat". An interactive quiz solves "studying is boring".',
      'You have agency: you get to decide what you build. Over the next 69 weeks you will make games, art, simulations, inventions and your first Python programs.',
    ],
    vocab: {
      Innovator: 'A person who creates new solutions to problems.',
      'Computational Thinking': 'Thinking tools for solving problems the way a computer scientist does.',
      Prototype: 'An early test version of an invention.',
      Agency: 'Having the power to choose and create.',
    },
    guided: {
      intro: 'Deconstruct three kid-built inventions: what problem does each one solve?',
      steps: [
        'Pet feeder timer: problem = "the cat gets hungry when we forget". Input = a timer. Output = food drops.',
        'Interactive quiz: problem = "revising spellings is boring". Input = typed answers. Output = points and feedback.',
        'Animated math story: problem = "fractions are confusing". It shows fractions as pizza slices moving on screen.',
        'Pattern: every invention = a user + a problem + a solution.',
      ],
    },
    handsOn: {
      intro: 'Invention Scavenger Hunt: match each everyday technology to the problem it was designed to solve.',
      activity: match('What problem does it solve?', 'Match each invention to its problem.', [
        ['Traffic light', 'Cars and people crashing at junctions'],
        ['Calculator', 'Big sums take a long time by hand'],
        ['Alarm clock', 'Waking up on time'],
        ['Projector', 'A whole class cannot see one small screen'],
      ], 'Invention', 'Problem it solves'),
    },
    challenge: {
      task: 'Create your Innovation Vision Map: three dream interactive projects you want to build during Young Innovators, and the personal goals behind them.',
      criteria: ['My map shows 3 dream projects.', 'Each project says who it is for or what problem it solves.', 'I wrote one personal goal for this course.'],
      activity: {
        type: 'planner',
        title: 'Personal Innovation Map',
        prompt: 'Saved only in this browser. Use a nickname, not your real name.',
        fields: [
          { label: 'Innovator nickname', hint: 'e.g. Nova Builder' },
          { label: 'Dream project 1 (and who it helps)', hint: 'e.g. a game that teaches times tables to my little brother', long: true },
          { label: 'Dream project 2 (and who it helps)', hint: 'e.g. a simulation of my school garden', long: true },
          { label: 'Dream project 3 (and who it helps)', hint: 'e.g. a reminder app for watering plants', long: true },
          { label: 'My goal for this course', hint: 'e.g. finish a game that my family can play' },
          { label: 'My coding experience so far', hint: 'None yet / a bit of Scratch / lots of Scratch' },
        ],
      },
    },
    debug: {
      intro: 'Diagnostic Puzzle Check: the steps to launch a game are scrambled. Put them back in a logical order.',
      activity: order('Launch the game', 'Order the steps.', ['Turn on the computer', 'Open the browser', 'Open the game page', 'Press the start button']),
    },
    check: quiz([
      q('What does an innovator do?', ['Notices a problem and creates a solution', 'Only plays games', 'Copies other people’s work'], 0),
      q('Which is part of computational thinking?', ['Breaking a big problem into smaller parts', 'Guessing randomly', 'Typing as fast as possible'], 0),
      q('What is a prototype?', ['An early test version of an invention', 'The final product in a shop', 'A kind of keyboard'], 0),
    ]),
    expected: 'A Personal Innovation Map with three dream projects and a personal goal.',
  },
  {
    week: 2,
    platform: 'unplugged-digital',
    activityLabel: 'Logic grid + predict the output + pattern completion',
    adaptation: 'Printed logic grids and Blockly/Hour of Code puzzles are replaced by built-in logic puzzles that work offline and need no account.',
    explain: [
      'Deduction means using facts (clues) to work out the answer for certain. Elimination means crossing out what cannot be true.',
      'In a logic grid, one ✗ often unlocks another fact. If Ana does not own the cat and Ben does not own the cat, Cy must own the cat!',
      'Constraints are rules that limit the answer. A good puzzle has exactly one answer that fits all its constraints.',
      'Conditional rules ("if it is raining, then take an umbrella") let you predict what will happen before you run them.',
    ],
    vocab: {
      Deduction: 'Working out an answer for certain from clues.',
      Constraint: 'A rule that limits the possible answers.',
      Elimination: 'Crossing out what cannot be true.',
      'Logic Grid': 'A table used to solve clue puzzles.',
      Rule: 'A statement that is always followed.',
    },
    guided: {
      intro: 'Watch how a single ✗ unlocks more deductions in a 3×3 grid.',
      steps: [
        'Clue: "Ben does not own the cat." Put ✗ in the Ben/Cat box.',
        'Clue: "Ana owns the dog." Put ✓ in Ana/Dog. Now Ana cannot own anything else, and nobody else owns the dog: add ✗s.',
        'Look at the Cat column: Ana ✗, Ben ✗, so Cy ✓ Cat.',
        'Only Ben and the fish are left: Ben ✓ Fish. Every row and column has exactly one ✓.',
      ],
    },
    handsOn: {
      intro: 'Solve the Detective Logic Grid. Mark ✓ and ✗ using the clues.',
      activity: {
        type: 'logic-grid',
        title: 'Who owns which pet?',
        prompt: 'Click a box to cycle: blank → ✓ → ✗. Each person has exactly one pet.',
        rowsLabel: 'Person',
        colsLabel: 'Pet',
        rows: ['Ana', 'Ben', 'Cy', 'Dee'],
        cols: ['Dog', 'Cat', 'Fish', 'Parrot'],
        clues: ['Ana owns the dog.', 'Ben does not own the cat or the parrot.', 'Dee’s pet can fly.'],
        solution: [0, 2, 1, 3],
      },
    },
    challenge: {
      task: 'Design an original 4-clue mystery logic puzzle for a partner. Test it: there must be exactly one answer.',
      criteria: ['My puzzle has 4 clues.', 'There is exactly one solution.', 'My partner can explain how they solved it.'],
      activity: mc('Predict the rule', 'Predict what each conditional rule set does.', [
        q('Rule: if it is raining then take an umbrella, else wear sunglasses. It is sunny. What happens?', ['Take an umbrella', 'Wear sunglasses', 'Both'], 1),
        q('Rule: if score > 10 and lives > 0 then say "Level up!". Score = 12, lives = 0. What happens?', ['"Level up!"', 'Nothing', 'Game crashes'], 1, 'AND needs both parts true. Lives is 0, so the condition is false.'),
      ]),
    },
    debug: {
      intro: 'One clue breaks this puzzle by contradicting another. Find it.',
      activity: bug('Contradictory clue', 'Three friends each have one colour. Find the clue that makes the puzzle impossible.', ['Clue 1: Mia’s colour is red.', 'Clue 2: Leo’s colour is blue.', 'Clue 3: Mia’s colour is green.', 'Clue 4: Sam’s colour is not red.'], 2, ['Remove clue 3 because it contradicts clue 1', 'Remove clue 2', 'Remove clue 4'], 'Mia cannot be both red and green. Clue 3 contradicts clue 1.'),
    },
    check: pattern('Pattern station', 'Complete each number or shape pattern.', [
      { sequence: ['2', '4', '8', '16', null], options: ['18', '24', '32'], answer: '32', rule: 'Double each time' },
      { sequence: ['1', '4', '9', '16', null], options: ['20', '25', '36'], answer: '25', rule: 'Square numbers' },
      { sequence: ['▲', '■', '■', '▲', '■', '■', null], options: ['▲', '■', '●'], answer: '▲', rule: 'ABB' },
    ]),
    expected: 'A solved 4×4 logic grid and your own 4-clue mystery puzzle.',
  },
  {
    week: 3,
    platform: 'unplugged-digital',
    activityLabel: 'Grid rover algorithm (compare paths) + find the error',
    explain: [
      'An algorithm is a finite list of clear, unambiguous steps that achieves a goal. "Walk a bit" is ambiguous. "Move 3 squares east" is not.',
      'There is often more than one correct algorithm. Two recipes can both bake a cake.',
      'We compare algorithms by efficiency (how many steps), safety (does it avoid hazards?) and how well it copes with surprises.',
      'Optimization means improving an algorithm, for example removing steps that do nothing useful.',
    ],
    vocab: {
      Algorithm: 'A finite, unambiguous sequence of steps.',
      Efficiency: 'Doing the job with fewer steps or less time.',
      Ambiguity: 'When an instruction could mean more than one thing.',
      Optimization: 'Improving an algorithm.',
      Path: 'The route a rover takes.',
    },
    guided: {
      intro: 'Two strategies for a maze.',
      steps: [
        'Wall-follower: keep your right hand on the wall. It always works in simple mazes, but can take a long route.',
        'Shortest path: plan the most direct route. Fewer steps, but you must plan carefully around hazards.',
        'Count the steps of each strategy. Which is more efficient? Which is safer?',
      ],
    },
    handsOn: {
      intro: 'Algorithm Duel: program the rover to reach the target in as few steps as possible while avoiding hazards.',
      activity: {
        type: 'grid-program',
        title: 'Algorithm duel',
        prompt: 'Reach the flag. Try to use 10 commands or fewer. Use Repeat to make your program shorter.',
        world: world(7, 5, [0, 4], [6, 0], { walls: [[2, 4], [2, 3], [4, 1], [4, 2], [4, 0]], startLabel: 'Rover', goalLabel: 'Target' }),
        maxSteps: 14,
        allowRepeat: true,
      },
    },
    challenge: {
      task: 'Draft two flowcharts (Path A and Path B) for an everyday digital task, like finding a video or sorting library books. Count the steps and explain the trade-off.',
      criteria: ['I wrote two different algorithms for the same goal.', 'I counted the steps of each.', 'I explained which is faster and which is safer.'],
      activity: mc('Compare the algorithms', 'Two algorithms find a library book.', [
        q('Path A checks every shelf from the start (20 checks). Path B goes straight to the right section using the label (4 checks). Which is more efficient?', ['Path A', 'Path B', 'Both are the same'], 1),
        q('What could make Path B fail?', ['A book put in the wrong section', 'Too many shelves', 'Nothing'], 0, 'Path B relies on books being in the right place: an edge case.'),
      ]),
    },
    debug: {
      intro: 'This rover path is bloated. Find a redundant instruction that cancels out another.',
      activity: bug('Bloated path', 'Click a step that is pointless.', ['➡ right', '➡ right', '⬅ left', '⬆ up', '⬆ up', '➡ right'], 2, ['Remove "left" (and one "right") because they cancel out', 'Add more "up" steps', 'Remove both "up" steps'], 'Right then left ends up where you started. Removing both saves 2 steps.', true),
    },
    check: quiz([
      q('Which instruction is unambiguous?', ['Go a little way', 'Move 4 squares north', 'Head over there'], 1),
      q('Two algorithms both work. How can you compare them?', ['Count steps and check safety', 'Pick the one with the longest name', 'You cannot compare them'], 0),
      q('What is optimization?', ['Improving an algorithm', 'Breaking an algorithm', 'Printing it'], 0),
    ]),
    expected: 'A working rover algorithm and a comparison blueprint of two paths with step counts.',
  },
  {
    week: 4,
    platform: 'unplugged-digital',
    activityLabel: 'Ordering (dependencies) + task board + find the error',
    explain: [
      'Decomposition means breaking a big system into smaller modules you can build and test one at a time.',
      'Some subtasks depend on others. You must create the score variable before you can add points to it. That is a dependency.',
      'A hierarchy (tree) shows the big project at the top and smaller tasks underneath.',
    ],
    vocab: {
      Decomposition: 'Breaking a big problem into smaller parts.',
      Subtask: 'One small part of a bigger job.',
      Dependency: 'When one task must happen before another.',
      Modular: 'Built from separate parts that fit together.',
      Hierarchy: 'An order from big to small, like a family tree.',
    },
    guided: {
      intro: 'Decompose "Whack-a-Mole" into 4 modules.',
      steps: ['Module 1, Mole movement: moles pop up in random holes.', 'Module 2, Hammer input: clicking a mole hits it.', 'Module 3, Score tracker: a variable counts hits.', 'Module 4, Timer: the game ends after 30 seconds.', 'Dependencies: the score needs the hammer hit to exist first.'],
    },
    handsOn: {
      intro: 'Put the Whack-a-Mole build tasks in an order that respects every dependency.',
      activity: order('Build order', 'Order the tasks so nothing is built before what it needs.', ['Draw the mole and hole sprites', 'Make moles pop up in random holes', 'Detect when a mole is clicked', 'Create the score variable', 'Add 1 to the score on each hit', 'Stop the game when the timer reaches 0']),
    },
    challenge: {
      task: 'Pick a favourite game or app and map it into at least 4 modules with dependencies. Add time estimates for a sprint plan.',
      criteria: ['At least 4 modules.', 'Dependencies are in the right order.', 'Each module has a time estimate.'],
      activity: { type: 'task-board', title: 'System decomposition board', prompt: 'Add one card per module. Put them in To Do in dependency order.', starterTasks: ['Player movement', 'Enemies', 'Score', 'Timer'] },
    },
    debug: {
      intro: 'This plan has a circular or backwards dependency. Find it.',
      activity: bug('Backwards plan', 'Find the task that comes before something it needs.', ['1. Add 1 to score when coin collected', '2. Create the score variable', '3. Make the coin sprite', '4. Detect player touching coin'], 0, ['Move "Add 1 to score" to after the variable, coin and touch detection', 'Delete "Make the coin sprite"', 'Move step 2 to the end'], 'You cannot change a score that does not exist yet, or collect a coin that has not been made.'),
    },
    check: quiz([
      q('What is a dependency?', ['A task that must come before another', 'A kind of sprite', 'A bug'], 0),
      q('Why build in modules?', ['Each part can be built and tested on its own', 'It makes code harder to read', 'Modules are slower'], 0),
      q('Whack-a-Mole: which must come first?', ['Create the score variable', 'Add 1 to the score', 'Show the final score'], 0),
    ]),
    expected: 'A system decomposition map with 4+ modules in dependency order.',
  },
  {
    week: 5,
    platform: 'unplugged-digital',
    activityLabel: 'Categorisation (essential vs detail) + pattern + find the error',
    explain: [
      'Abstraction means keeping only the details that matter and hiding the rest. A metro map ignores trees and houses; it only shows stations and lines.',
      'Generalization means finding one rule that works for a whole family of problems.',
      'Flappy Bird, the browser dinosaur and the helicopter game look different, but they share one rule: press to jump up, otherwise fall down. That rule is the abstraction.',
    ],
    vocab: {
      Abstraction: 'Hiding unneeded details to focus on what matters.',
      Generalization: 'One rule that works for many cases.',
      Filter: 'Remove what you do not need.',
      Model: 'A simplified version of something real.',
      'Rule-Based': 'Working by following set rules.',
    },
    guided: {
      intro: 'Abstracting game mechanics.',
      steps: ['List what you see in three jumping games: birds, pipes, cacti, helicopters, clouds…', 'Cross out cosmetic details (colours, characters, backgrounds).', 'What is left? "Press: move up. Otherwise: fall. Touching an obstacle: game over."', 'That rule could build any of the three games.'],
    },
    handsOn: {
      intro: 'Sort the details of a jumping game: essential mechanic, or cosmetic decoration?',
      activity: sort('Essential or cosmetic?', 'Sort each detail.', ['Essential rule (mechanic)', 'Cosmetic detail (decoration)'], [
        ['Pressing a key makes the player move up', 0],
        ['Gravity pulls the player down', 0],
        ['Touching an obstacle ends the game', 0],
        ['Score goes up for each obstacle passed', 0],
        ['The player is a yellow bird', 1],
        ['Clouds in the background', 1],
        ['The pipes are green', 1],
      ]),
    },
    challenge: {
      task: 'Create a rule-based puzzle that relies on an abstract pattern, not on pictures. Then design an icon for a complex action (like "undo").',
      criteria: ['My puzzle works with plain shapes or numbers.', 'It follows one clear rule.', 'Someone else can find the rule.'],
      activity: pattern('Find the general rule', 'Each sequence follows one rule. Find the next item.', [
        { sequence: ['3', '6', '9', '12', null], options: ['13', '15', '18'], answer: '15', rule: '+3 each time' },
        { sequence: ['A', 'C', 'E', 'G', null], options: ['H', 'I', 'J'], answer: 'I', rule: 'Skip one letter' },
        { sequence: ['⬆', '➡', '⬇', '⬅', '⬆', null], options: ['⬆', '➡', '⬇'], answer: '➡', rule: 'Turn clockwise' },
      ]),
    },
    debug: {
      intro: 'This instruction manual is full of fluff. Find the sentence that is not needed.',
      activity: bug('Fluffy manual', 'Which line can be removed without losing any instruction?', ['Press the power button.', 'The power button is a lovely shade of blue, chosen by our designers.', 'Wait for the green light.', 'Press Start.'], 1, ['Remove the sentence about the colour', 'Remove "Press Start"', 'Remove "Wait for the green light"'], 'The colour does not help anyone use the device. Abstraction removes it.'),
    },
    check: quiz([
      q('What is abstraction?', ['Keeping important details and hiding the rest', 'Adding more decoration', 'Deleting everything'], 0),
      q('A metro map does not show trees. Why?', ['They are not needed to plan a journey', 'Trees are secret', 'It forgot'], 0),
      q('Which is a general rule?', ['Press to jump, otherwise fall', 'The bird is yellow', 'The sky is blue'], 0),
    ]),
    expected: 'An abstract rule blueprint and a pattern puzzle that works without decoration.',
  },
  {
    week: 6,
    platform: 'unplugged-digital',
    activityLabel: 'Test-case table (predict output) + find the error + categorisation',
    adaptation: 'The PDF uses bugged Scratch projects here. Because Young Innovators begins Scratch in Week 7, GIAST CodeLab teaches the same testing skills with step-by-step program traces on screen.',
    explain: [
      'There are three kinds of bugs. A syntax error is a typing or structure mistake, so the program will not run. A runtime crash happens while the program runs. A logic flaw runs fine but gives the wrong answer.',
      'A test case has an input, the expected output (what should happen) and the actual output (what did happen). If they differ, you found a bug!',
      'Edge cases are the extreme values at the boundaries: 0, the largest number, the very edge of the screen. Bugs love to hide there.',
    ],
    vocab: {
      'Test Case': 'An input plus the output you expect.',
      'Expected Output': 'What should happen.',
      'Actual Output': 'What really happened.',
      'Logic Flaw': 'A mistake that gives the wrong result without crashing.',
      'Edge Case': 'A test at an extreme or boundary value.',
    },
    guided: {
      intro: 'Using a test matrix.',
      steps: ['Program: "add 10 points for each coin". Input: 3 coins.', 'Expected output (work it out by hand): 30 points.', 'Run it. Actual output: 20 points.', 'Expected ≠ actual, so there is a bug. Now look for it: maybe the loop runs only 2 times (an off-by-one error).'],
    },
    handsOn: {
      intro: 'The Broken Factory Hunt: each program has one hidden bug. Use test cases to find which kind.',
      activity: sort('Classify the bug', 'Decide what type of bug each one is.', ['Syntax error (will not run)', 'Logic flaw (wrong answer)', 'Runtime crash (stops while running)'], [
        ['A loop should run 10 times but runs 9 (off-by-one)', 1],
        ['A score that was never set to 0 starts at 50', 1],
        ['"If health > 0 then game over" (inverted condition)', 1],
        ['A missing bracket so the program cannot start', 0],
        ['Dividing by zero makes the program stop halfway', 2],
      ]),
    },
    challenge: {
      task: 'Forensic audit: run test cases on the counter program, write a Bug Incident Report, and choose the verified fix.',
      criteria: ['I wrote input, expected and actual output.', 'I named the root cause.', 'I tested my fix with the same test case.'],
      activity: mc('Test matrix', 'Program: score = 0; repeat (coins − 1): score = score + 10.', [
        q('Input: 3 coins. Expected output?', ['20', '30', '40'], 1),
        q('Actual output of this program for 3 coins?', ['20', '30', '40'], 0, 'The loop runs coins − 1 = 2 times.'),
        q('What is the root cause?', ['Off-by-one: the loop should repeat "coins" times', 'The score should start at 10', 'Nothing is wrong'], 0),
        q('Edge case: input 0 coins. What should the score be?', ['0', '-10', '10'], 0),
      ]),
    },
    debug: {
      intro: 'Edge case: a character should stop at the right edge (x = 240) but bounces off the screen.',
      activity: bug('Off the edge', 'Find the faulty line.', ['forever', '    change x by 10', '    if x position > 2400 then', '        set x to 240'], 2, ['Change 2400 to 240', 'Change 10 to 100', 'Delete "set x to 240"'], 'The boundary was typed as 2400, so the check never happens at the real edge (240).', true),
    },
    check: tf('Testing facts', 'True or false?', [
      ['If expected output and actual output are different, there is a bug.', true],
      ['A logic flaw always crashes the program.', false, 'Logic flaws often run fine but give wrong answers.'],
      ['Testing with 0 and very large numbers is testing edge cases.', true],
      ['If a program runs without crashing, it has no bugs.', false],
    ]),
    expected: 'A completed test matrix, a Bug Incident Report and a verified fix.',
  },
];
