import type { LessonContent } from '../../src/courses/types';
import { bug, mc, order, pattern, q, quiz, sort, world } from '../helpers';

/** Logic Bloom Module 1: Code Explorers (Weeks 1–6). Source: Logic Bloom PDF pages 9–14. */
export const lessons: LessonContent[] = [
  {
    week: 1,
    platform: 'unplugged-digital',
    activityLabel: 'Categorisation + find the error + multiple choice',
    explain: [
      'A computer is a machine. It does not think or feel like you do. It waits for instructions and then follows them one at a time, exactly as they are written.',
      'The instructions we give a computer are called code. A person who writes code is called a programmer. This year, that person is you!',
      'Some things need instructions to work, like a tablet or a toaster. Some things are just simple objects, like a rock. And living things, like a dog or a friend, can think for themselves.',
    ],
    vocab: {
      Computer: 'A machine that follows instructions very quickly.',
      Instruction: 'One clear thing to do, like "clap once".',
      Code: 'Instructions written for a computer.',
      Programmer: 'A person who writes code.',
    },
    guided: {
      intro: 'Let us write a "Classroom Robot Protocol" together. Pretend a robot helper must pick up a marker from the table.',
      steps: [
        'Say: "Robot, stand up." The robot only stands. It does nothing else.',
        'Say: "Turn to face the table." Point with words, not with your finger. Robots cannot see you point!',
        'Say: "Walk 4 steps forward." Count the steps out loud.',
        'Say: "Reach out your hand." Then: "Pick up the marker."',
        'Read all five steps again. Each step is one instruction. Together they are a program!',
      ],
    },
    handsOn: {
      intro: 'Sort each thing into the right group. Does it follow instructions, think for itself, or neither?',
      activity: sort('Who needs instructions?', 'Put each thing into a group, then press Check.', ['Machine that follows instructions', 'Living thing that thinks for itself', 'Simple object'], [
        ['Tablet', 0],
        ['Toaster', 0],
        ['Calculator', 0],
        ['Game console', 0],
        ['Dog', 1, 'A dog has a brain and makes its own choices.'],
        ['You!', 1],
        ['Rock', 2, 'A rock does nothing at all, even with instructions.'],
        ['Spoon', 2],
        ['Crayon', 2],
      ]),
    },
    challenge: {
      task: 'Make your Coder Identity Card. You can draw it on paper or plan it here.',
      steps: [
        'Choose a fun coder nickname. You do not need to use your real name.',
        'Draw a badge or symbol that shows who you are as a coder.',
        'Write or draw 3 dream projects you want to make this year (a game, a story, an animation…).',
      ],
      criteria: ['My card has a coder nickname.', 'My card has a badge picture.', 'My card shows 3 dream projects.'],
      activity: {
        type: 'planner',
        title: 'My Coder Identity Card',
        prompt: 'Fill in your card. It is saved only in this browser. Do not type your real name or address.',
        fields: [
          { label: 'Coder nickname', hint: 'e.g. Captain Code' },
          { label: 'My badge idea', hint: 'e.g. a rocket with a star' },
          { label: 'Dream project 1', hint: 'e.g. a jumping frog game' },
          { label: 'Dream project 2', hint: 'e.g. a talking birthday card' },
          { label: 'Dream project 3', hint: 'e.g. a robot dance' },
        ],
      },
    },
    debug: {
      intro: 'The robot tried to follow these instructions, but something went wrong. Find the step in the wrong place.',
      activity: bug('Robot marker mix-up', 'Click the step that is in the wrong place. Then choose the best fix.', ['Stand up', 'Pick up the marker', 'Walk 4 steps to the table', 'Reach out your hand'], 1, [
        'Move "Pick up the marker" to the very end',
        'Delete "Stand up"',
        'Add "Clap twice" at the start',
      ], 'The robot cannot pick up the marker before it has walked to the table and reached out. Order matters!'),
    },
    check: quiz([
      q('What is a computer?', ['A machine that follows instructions', 'A living thing that thinks', 'A toy that never does anything'], 0),
      q('Who writes the instructions for a computer?', ['The computer itself', 'A programmer', 'Nobody'], 1),
      q('In "Programmer Says", the programmer says "clap once". Then someone else says "clap twice". What does the computer do?', ['Claps once', 'Claps twice', 'Claps three times'], 0, 'A computer only follows instructions from its program.'),
      q('Does a computer have feelings?', ['Yes, it gets sad', 'No, it only follows instructions', 'Only on Mondays'], 1),
    ]),
    expected: 'A Coder Identity Card with a nickname, a badge and 3 dream projects, and you can explain that a computer follows instructions written by people.',
  },
  {
    week: 2,
    platform: 'unplugged-digital',
    activityLabel: 'Build a sequence (grid robot) + find the error',
    explain: [
      'Robots are very literal. If you say "make a sandwich", a robot does not know what you mean. You must tell it each tiny step.',
      'Being precise means being exact. "Go over there" is not precise. "Move 2 squares up" is precise.',
      'A sequence is a list of commands in order. The robot does the first command, then the next, then the next, until there are no more.',
    ],
    vocab: {
      Sequence: 'Steps that happen in a set order.',
      Precision: 'Being exact, with no guessing.',
      Command: 'An order you give, like "move right".',
      Direction: 'Which way to go: up, down, left or right.',
    },
    guided: {
      intro: 'Help the rover reach the space station on a grid. Each arrow card moves the rover exactly one square.',
      steps: [
        'Find the rover (start) and the space station (goal) on the grid.',
        'Look for the rocks. The rover must not drive into them.',
        'Count how many squares the rover must go right, and how many up.',
        'Add one arrow for each square. Do not skip any squares!',
        'Press Run and watch the rover follow your commands exactly.',
      ],
    },
    handsOn: {
      intro: 'Program the rover! Add arrow commands to guide it from the launchpad to the space station without hitting the rocks.',
      activity: {
        type: 'grid-program',
        title: 'Rover navigator',
        prompt: 'Use the arrow buttons to build your program. Press Run to test it. Press Reset to start again.',
        world: world(5, 5, [0, 4], [4, 0], { walls: [[1, 3], [3, 1]], startLabel: 'Launchpad', goalLabel: 'Space station' }),
        maxSteps: 12,
      },
    },
    challenge: {
      task: 'Partner Grid Relay: guide the rover through a harder course with more rocks. If you have a partner, one of you is the programmer and one is the robot. Then swap.',
      criteria: ['The rover reaches the space station.', 'The rover never bumps into a rock.', 'Every command is one exact arrow.'],
      activity: {
        type: 'grid-program',
        title: 'Harder rover course',
        prompt: 'Four rocks this time! Plan your path before you add commands.',
        world: world(6, 6, [0, 5], [5, 0], { walls: [[1, 4], [2, 2], [4, 3], [4, 1]], startLabel: 'Launchpad', goalLabel: 'Space station' }),
        maxSteps: 16,
      },
    },
    debug: {
      intro: 'The sandwich robot made a big mess! One instruction was not precise enough.',
      activity: bug('Sandwich robot', 'Click the instruction that made the mess, then choose a more precise one.', ['Take out two slices of bread', 'Put the jam jar on the bread', 'Spread the jam with a knife', 'Put the two slices together'], 1, [
        'Open the jar and scoop some jam with the knife',
        'Put the bread on the jam jar',
        'Eat the jam jar',
      ], 'The robot put the whole jar on the bread! Precise instructions say exactly what to do.'),
    },
    check: quiz([
      q('Which instruction is the most precise?', ['Go over there', 'Move 3 squares up', 'Walk somewhere nice'], 1),
      q('A robot is told "move right, move right". Where does it go?', ['1 square right', '2 squares right', '2 squares up'], 1),
      q('A robot is about to bump into a wall. What will it do?', ['Stop by itself', 'Bump into the wall, unless we program it to stop', 'Jump over the wall'], 1, 'Robots only do what the instructions say.'),
    ]),
    expected: 'A working arrow program that takes the rover from the launchpad to the space station without touching any rocks.',
  },
  {
    week: 3,
    platform: 'unplugged-digital',
    activityLabel: 'Drag-and-drop ordering + find the error',
    explain: [
      'An algorithm is a list of steps, in order, that helps you reach a goal. Brushing your teeth is an algorithm. So is launching a rocket!',
      'Every algorithm has a beginning, a middle and an end. If you mix up the order, the result can go wrong. Try putting on your shoes before your socks!',
    ],
    vocab: {
      Algorithm: 'A list of steps, in order, to reach a goal.',
      'Step-by-Step': 'Doing one thing at a time, in order.',
      Beginning: 'The first part.',
      Middle: 'The part in between.',
      End: 'The last part, when the goal is done.',
    },
    guided: {
      intro: 'Let us turn "Baking a cupcake" into an algorithm.',
      steps: [
        'Beginning: what do we do first? Mix the batter.',
        'Middle: pour the batter into cupcake cups, then bake them in the oven.',
        'End: let them cool, then add the frosting.',
        'Check: could we add frosting before baking? No! The order is important.',
      ],
    },
    handsOn: {
      intro: 'Put the cupcake algorithm in the right order. Drag the cards, or use the up and down buttons.',
      activity: order('Cupcake algorithm', 'Put the steps in order from first (top) to last (bottom).', ['Mix the batter', 'Pour the batter into cupcake cups', 'Bake them in the oven', 'Let the cupcakes cool', 'Add the frosting']),
    },
    challenge: {
      task: 'Make an Everyday Algorithm Comic. Pick a task like planting a seed or building a snowman. Draw it in 4 boxes, with a START banner and a STOP banner.',
      criteria: ['My comic has exactly 4 steps.', 'The steps are in the right order.', 'It has a clear START and STOP.'],
      activity: order('Plant a seed', 'Warm-up: put these seed-planting steps in order before you draw your own comic.', ['Dig a small hole', 'Drop the seed in the hole', 'Cover the seed with soil', 'Water the soil']),
    },
    debug: {
      intro: 'This ice cream sundae algorithm has a step in the wrong place.',
      activity: bug('Sundae mix-up', 'Find the step in the wrong place, then choose the fix.', ['Put the cherry on top', 'Put ice cream in a bowl', 'Pour on the chocolate sauce', 'Add sprinkles'], 0, [
        'Move "Put the cherry on top" to the end',
        'Delete "Add sprinkles"',
        'Move "Put ice cream in a bowl" to the end',
      ], 'The cherry goes on top, so it must come last.'),
    },
    check: quiz([
      q('What is an algorithm?', ['A list of steps in order to reach a goal', 'A kind of fruit', 'A random guess'], 0),
      q('Which comes first when getting dressed?', ['Shoes', 'Socks', 'It does not matter'], 1),
      q('What is the END of the cupcake algorithm?', ['Mix the batter', 'Bake them', 'Add the frosting'], 2),
    ]),
    expected: 'A correctly ordered algorithm with a beginning, middle and end, and a 4-step comic of an everyday task.',
  },
  {
    week: 4,
    platform: 'unplugged-digital',
    activityLabel: 'Pattern completion + find the error',
    explain: [
      'A pattern is something that repeats. Clap, snap, clap, snap… the part that repeats is "clap, snap".',
      'To find a pattern, look for the repeating team, not just the last thing. Then you can predict what comes next.',
      'Computers love patterns. If we spot a pattern, we can tell the computer to repeat it instead of writing every step again.',
    ],
    vocab: {
      Pattern: 'Something that repeats in a regular way.',
      Repeat: 'To do the same thing again.',
      Predict: 'To make a smart guess about what comes next.',
      Rule: 'The secret that tells you how the pattern works.',
    },
    guided: {
      intro: 'Let us find the repeating team in a movement pattern: Stomp, Clap, Hop, Stomp, Clap, Hop…',
      steps: [
        'Say the pattern out loud and do the moves.',
        'Find where it starts again: Stomp comes back after Hop.',
        'So the repeating team is "Stomp, Clap, Hop". That is an ABC pattern.',
        'Predict the 10th move: count in teams of 3. Moves 1, 4, 7 and 10 are all Stomp!',
      ],
    },
    handsOn: {
      intro: 'Be a pattern detective. Choose what goes in the empty space.',
      activity: pattern('Pattern detective', 'Pick the missing piece for each pattern.', [
        { sequence: ['🔴', '🔵', '🔴', '🔵', '🔴', null], options: ['🔴', '🔵', '🟡'], answer: '🔵', rule: 'AB: red, blue' },
        { sequence: ['⭐', '🌙', '☀️', '⭐', '🌙', null], options: ['⭐', '🌙', '☀️'], answer: '☀️', rule: 'ABC: star, moon, sun' },
        { sequence: ['🟩', '🟩', '🔺', '🟩', '🟩', null, '🟩'], options: ['🟩', '🔺', '⚪'], answer: '🔺', rule: 'AAB: square, square, triangle' },
        { sequence: ['Stomp', 'Clap', 'Hop', 'Stomp', 'Clap', 'Hop', 'Stomp', null], options: ['Stomp', 'Clap', 'Hop'], answer: 'Clap', rule: 'ABC: stomp, clap, hop' },
      ]),
    },
    challenge: {
      task: 'Pattern Puzzle Maker: make an 8-tile repeating pattern with shapes, cards or drawings. Hide one tile and ask a friend or family member to find it.',
      criteria: ['My pattern has 8 tiles.', 'It has a clear repeating team.', 'One tile is hidden, and my friend can solve it.'],
      activity: pattern('Practice: 8th and 9th tiles', 'In an ABC pattern, what are the 8th and 9th tiles? Solve these first.', [
        { sequence: ['🍎', '🍌', '🍇', '🍎', '🍌', '🍇', '🍎', null], options: ['🍎', '🍌', '🍇'], answer: '🍌', rule: '8th tile' },
        { sequence: ['🍎', '🍌', '🍇', '🍎', '🍌', '🍇', '🍎', '🍌', null], options: ['🍎', '🍌', '🍇'], answer: '🍇', rule: '9th tile' },
      ]),
    },
    debug: {
      intro: 'One tile breaks this pattern. Can you find the bug?',
      activity: bug('Broken pattern', 'Click the tile that breaks the rule "red, blue, red, blue…".', ['🔴 red', '🔵 blue', '🔴 red', '🔵 blue', '🔵 blue', '🔵 blue'], 4, [
        'Change tile 5 to red',
        'Change tile 1 to blue',
        'Remove tile 2',
      ], 'After blue comes red. Tile 5 should be red.'),
    },
    check: quiz([
      q('What is the repeating team in: clap, snap, clap, snap?', ['clap', 'clap, snap', 'snap, snap'], 1),
      q('What comes next? 🐶 🐱 🐶 🐱 🐶 …', ['🐶', '🐱', '🐭'], 1),
      q('Why do computers like patterns?', ['We can tell them to repeat instead of writing every step', 'Patterns are pretty', 'They do not like patterns'], 0),
    ]),
    expected: 'You can find the repeating team in AB, ABC and AAB patterns and predict the missing tile.',
  },
  {
    week: 5,
    platform: 'unplugged-digital',
    activityLabel: 'Categorisation (Venn diagram) + logic grid',
    explain: [
      'An attribute is something you can notice about an object, like its colour, size or shape.',
      'We can sort things using rules. "Red" is one rule. "Has 4 corners" is another rule.',
      'A Venn diagram uses two circles. Things that follow both rules go in the middle where the circles overlap. Things that follow neither rule go outside.',
    ],
    vocab: {
      Sort: 'To put things into groups.',
      Attribute: 'Something you can notice, like colour or shape.',
      Rule: 'A test that says if something belongs in a group.',
      Match: 'When something fits a rule.',
      'Venn Diagram': 'Two overlapping circles for sorting with two rules.',
    },
    guided: {
      intro: 'Mystery Rule Game: a secret box only accepts some shapes. Can you guess the rule?',
      steps: [
        'The box says YES to: square, rectangle, diamond.',
        'The box says NO to: circle, triangle.',
        'What do the YES shapes have in common? They all have 4 corners!',
        'Test your rule: would a kite shape go in? Yes, it has 4 corners.',
      ],
    },
    handsOn: {
      intro: 'Sort the shapes into a Venn diagram with two rules: "Red" and "Has 4 corners".',
      activity: sort('Shape Venn diagram', 'Choose the right place for each shape.', ['Red only', '4 corners only', 'Red AND 4 corners (middle)', 'Neither (outside)'], [
        ['Red circle', 0],
        ['Red triangle', 0],
        ['Blue square', 1],
        ['Green rectangle', 1],
        ['Red square', 2, 'It is red and has 4 corners, so it goes in the middle.'],
        ['Red rectangle', 2],
        ['Yellow triangle', 3, 'Not red, and only 3 corners.'],
        ['Blue circle', 3],
      ]),
    },
    challenge: {
      task: 'Alien Logic Puzzle: use the clues to work out which colour each alien is. Then make your own 4-clue "Who am I?" alien card for a friend.',
      criteria: ['I solved the alien puzzle using the clues.', 'My own card has 4 clues.', 'Only one alien fits all my clues.'],
      activity: {
        type: 'logic-grid',
        title: 'Alien colours',
        prompt: 'Click a box to mark it ✓ (yes) or ✗ (no). Each alien has one colour.',
        rowsLabel: 'Alien',
        colsLabel: 'Colour',
        rows: ['Zib', 'Pog', 'Lulu'],
        cols: ['Green', 'Purple', 'Orange'],
        clues: ['Zib is NOT green.', 'Pog is purple.', 'Lulu is not purple.'],
        solution: [2, 1, 0],
      },
    },
    debug: {
      intro: 'The secret box rule is "only shapes with 4 corners". One shape got in by mistake.',
      activity: bug('Secret box bug', 'Find the shape that does not follow the rule.', ['Square', 'Rectangle', 'Triangle', 'Diamond'], 2, [
        'Take the triangle out of the box',
        'Take the square out of the box',
        'Change the rule to "only red shapes"',
      ], 'A triangle has 3 corners, so it does not follow the rule.'),
    },
    check: quiz([
      q('A red square goes in a Venn diagram with "Red" and "Square". Where does it go?', ['Red only', 'Square only', 'The middle (both)'], 2),
      q('Which shape is NOT red?', ['Red apple', 'Blue ball', 'Red car'], 1),
      q('What is an attribute?', ['Something you can notice, like colour', 'A kind of robot', 'A number'], 0),
    ]),
    expected: 'A sorted Venn diagram and a solved alien logic puzzle, explained with "if… then…" thinking.',
  },
  {
    week: 6,
    platform: 'unplugged-digital',
    overrides: {
      nextWeek: 'Our hands and brains are now fully trained in coding logic. Next week, we bring our code to the digital screen in Scratch 3.0!',
    },
    activityLabel: 'Build a sequence with collectables + trace the algorithm',
    explain: [
      'Today you are a code explorer on Treasure Island! You will use everything you learned: precise commands, sequences, patterns and logic.',
      'Good explorers plan before they move. Look for traps, find the safe path, then write the commands in order.',
      'Debugging means finding and fixing mistakes. If your path does not work, test it step by step to find the problem.',
    ],
    vocab: {
      Quest: 'A big adventure with a goal.',
      Solution: 'An answer that works.',
      Map: 'A picture that shows where things are.',
      Debug: 'To find and fix a mistake.',
      Proof: 'A way to show your answer is right.',
    },
    guided: {
      intro: 'Stage 1: crossing the swamp. Some squares are quicksand!',
      steps: [
        'Look at the map. Mark every quicksand square in your head.',
        'Find the safe squares that join the start to the treasure.',
        'Write one arrow for each square along the safe path.',
        'Trace your path with your finger before you press Run. That is your proof!',
      ],
    },
    handsOn: {
      intro: 'Guide the explorer to the treasure chest. Collect all 3 gems on the way and avoid the quicksand.',
      activity: {
        type: 'grid-program',
        title: 'Treasure Island quest',
        prompt: 'Build your path with arrows. You must collect every gem 💎 and reach the treasure.',
        world: world(6, 6, [0, 5], [5, 0], { walls: [[1, 5], [1, 4], [3, 3], [3, 2], [5, 2], [2, 0]], items: [[0, 2], [4, 4], [4, 1]], startLabel: 'Boat', goalLabel: 'Treasure' }),
        maxSteps: 15,
        collectAll: true,
      },
    },
    challenge: {
      task: 'Treasure Hunt Code Squad: write the complete master path for the island and explain why it is bug-free. Can you do it in 15 commands or fewer?',
      criteria: ['My path reaches the treasure.', 'It collects all 3 gems.', 'It never steps on quicksand.', 'I can explain each step.'],
      activity: {
        type: 'trace',
        title: 'Trace the pirate’s path',
        prompt: 'A pirate followed these commands. Click the square where the pirate ends up, then press Check.',
        world: world(5, 5, [0, 4], [4, 0]),
        program: ['up', 'up', 'right', 'right', 'right', 'up'],
      },
    },
    debug: {
      intro: 'This explorer program walks straight into quicksand. Find the bad command.',
      activity: bug('Quicksand bug', 'The quicksand is 2 squares to the right of the start. Find the command that steps on it.', ['⬆ up', '➡ right', '⬇ down', '➡ right', '➡ right'], 2, [
        'Remove "down" so the explorer stays on the safe row',
        'Add another "right" at the start',
        'Change the first "up" to "down"',
      ], 'Going down moves the explorer back onto the quicksand row. Stay on the top path.', true),
    },
    check: mc('Quest check', 'Answer these questions about the quest.', [
      q('What should you do BEFORE writing your commands?', ['Plan the path and spot the traps', 'Press Run many times', 'Guess'], 0),
      q('Your path stops early. What is the best way to debug?', ['Start over with random arrows', 'Test it step by step to find the wrong command', 'Give up'], 1),
      q('Why is a shorter path often better?', ['Fewer commands means fewer chances for mistakes', 'Short paths are always wrong', 'It does not matter at all'], 0),
    ]),
    expected: 'A complete, tested path that collects all three gems and reaches the treasure, which you can explain step by step.',
  },
];

