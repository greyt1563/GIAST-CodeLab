import type { LessonContent } from '../../src/courses/types';
import { bug, checklist, mc, order, q, quiz, tf } from '../helpers';

const NO_CANVA = 'The PDF lists Canva Kids alongside Scratch. GIAST CodeLab keeps everything inside Scratch so no extra account or external service is needed.';

/** Logic Bloom Module 4: Creative Computing Studio (Weeks 20–25). Source: Logic Bloom PDF pages 31–36. */
export const lessons: LessonContent[] = [
  {
    week: 20,
    platform: 'scratch-pen',
    activityLabel: 'Scratch Pen workspace + symmetry canvas + find the error',
    adaptation: NO_CANVA,
    explain: [
      'Code can make art! The Pen extension lets a sprite draw lines wherever it moves, like holding a crayon.',
      '"pen down" starts drawing. "pen up" stops drawing. If you forget "pen up", you get stray scribbles.',
      '"stamp" prints a copy of the sprite on the stage. "change pen color by 10" makes rainbow colours.',
      'Positions use x (left and right) and y (up and down). "go to x: 0 y: 0" is the middle of the stage.',
    ],
    vocab: {
      'Digital Art': 'Art made with a computer.',
      Pen: 'A Scratch extension that draws lines.',
      'Color Effect': 'A Looks effect that changes a sprite’s colour.',
      Stamp: 'Print a copy of the sprite on the stage.',
      Palette: 'A set of colours to choose from.',
    },
    guided: {
      intro: 'Rainbow Brush Walkthrough.',
      steps: [
        'Open the starter. The Pen extension is already added (green Pen blocks at the bottom of the palette).',
        'Look at the rocket script: erase all, pen up, go to x: -200 y: 0, pen down.',
        'Add: repeat 40 → move 10 steps, change pen color by 10, turn 5 degrees.',
        'Press the green flag. The rocket draws a rainbow trail!',
        'Add "stamp" inside the loop to print rockets along the way.',
      ],
    },
    handsOn: {
      intro: 'Warm up your art brain: make a symmetric pattern, like a kaleidoscope. Every square you paint is mirrored.',
      activity: { type: 'symmetry', title: 'Kaleidoscope painter', prompt: 'Pick a colour and click squares. The mirror copies your painting. Paint at least 12 squares.', size: 10, mirror: 'both', minCells: 12 },
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-20-rainbow-rocket.sb3',
      starterNote: 'A rocket sprite on a starry backdrop, with the Pen extension ready.',
      usesPen: true,
      steps: ['Make the rocket draw a rainbow trail with pen down and change pen color.', 'Stamp stars or rockets as it flies.', 'Use pen up before moving to a new place.'],
      expected: 'A colourful trail and stamps drawn by code across the starry backdrop.',
    },
    challenge: {
      task: 'Cosmic Starlight Scene: code your rocket to fly around the stage and stamp glowing, colour-changing stars.',
      criteria: ['My art uses pen drawing or stamping.', 'The colours change as it draws.', 'There are no stray scribbles (I used pen up).'],
    },
    debug: {
      intro: 'A stray line goes across the whole picture! Find the bug.',
      activity: bug('Stray scribble', 'The rocket should jump to a new spot without drawing. Click the problem.', ['erase all', 'pen down', 'go to x: -200 y: 0', 'repeat 20', '    move 10 steps'], 1, ['Use "pen up" before "go to", then "pen down" after it', 'Delete "erase all"', 'Change 20 to 200'], 'The pen was down while the rocket jumped, so it drew a line. Lift the pen first.', true),
    },
    check: quiz([
      q('Which block starts drawing?', ['pen down', 'pen up', 'stamp'], 0),
      q('What does "stamp" do?', ['Prints a copy of the sprite', 'Deletes the sprite', 'Plays a sound'], 0),
      q('Where is x: 0 y: 0?', ['The middle of the stage', 'The top-left corner', 'Off the stage'], 0),
    ]),
    expected: 'A generative art scene made with pen drawing, stamps and colour changes.',
  },
  {
    week: 21,
    platform: 'scratch-pen',
    activityLabel: 'Geometry canvas (polygon explorer) + Scratch Pen workspace',
    explain: [
      'To draw a shape with code, the sprite walks a side, then turns, again and again.',
      'For a square: repeat 4 times → move 100 steps, turn 90 degrees. 4 × 90 = 360, a full turn!',
      'The magic polygon rule: the turn is 360 divided by the number of sides. Triangle: 360 ÷ 3 = 120. Hexagon: 360 ÷ 6 = 60.',
      'The length of a side and the angle of the turn are different numbers. Side = how far. Turn = how much to rotate.',
    ],
    vocab: {
      Angle: 'How much something turns.',
      Turn: 'Rotate to face a new way.',
      Degree: 'The unit for measuring turns. A full turn is 360 degrees.',
      Polygon: 'A flat shape with straight sides.',
      Symmetry: 'When one part matches another, like a mirror.',
      Mandala: 'A circle pattern made of repeating shapes.',
    },
    guided: {
      intro: 'The Magic Polygon Formula.',
      steps: [
        'Open the starter. It draws a square: repeat 4 → move 100 steps, turn 90 degrees.',
        'Change it to repeat 3 and turn 120. A triangle!',
        'Try repeat 6 and turn 60. A hexagon!',
        'Put the whole shape inside another "repeat 12" with "turn 30 degrees" after it. A mandala!',
      ],
    },
    handsOn: {
      intro: 'Use the polygon explorer to draw each target shape. Choose the sides and the turn, then press Draw.',
      activity: {
        type: 'polygon',
        mode: 'polygon',
        title: 'Polygon explorer',
        prompt: 'Draw a triangle, a square and a hexagon. The shape only closes if the turn is right!',
        targets: [
          { label: 'Triangle', sides: 3 },
          { label: 'Square', sides: 4 },
          { label: 'Hexagon', sides: 6 },
        ],
      },
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-21-polygons.sb3',
      starterNote: 'A pencil sprite that draws a square with the Pen extension.',
      usesPen: true,
      steps: ['Draw a triangle, a square and a hexagon by changing repeat and turn.', 'Make a mandala: repeat a shape 12 times with a 30 degree turn between them.', 'Change pen colour between shapes.'],
      expected: 'Clean polygons and a colourful geometric mandala drawn by loops.',
    },
    challenge: {
      task: 'Geometric Mandala Studio: experiment with turns and repeats to make a dazzling flower pattern.',
      criteria: ['My mandala uses a loop inside a loop.', 'I can say the turn for a square (90) and a triangle (120).', 'My pattern is colourful.'],
    },
    debug: {
      intro: 'This "square" does not close. Find the bug.',
      activity: bug('Open square', 'Find the wrong number, then choose the fix.', ['repeat 4', '    move 100 steps', '    turn 45 degrees', 'end'], 2, ['Change 45 to 90', 'Change 100 to 45', 'Change repeat 4 to repeat 2'], '4 × 45 = 180, only half a turn. A square needs 4 × 90 = 360.', true),
    },
    check: quiz([
      q('What turn draws a square?', ['45 degrees', '90 degrees', '120 degrees'], 1),
      q('How many degrees in a full turn?', ['100', '180', '360'], 2),
      q('What turn draws a triangle?', ['60 degrees', '90 degrees', '120 degrees'], 2),
    ]),
    expected: 'Polygons drawn with repeat loops and a geometric mandala.',
  },
  {
    week: 22,
    platform: 'scratch',
    activityLabel: 'Beat maker (rhythm grid) + Scratch Music workspace',
    explain: [
      'Rhythm is a pattern of sounds in time. A beat is the steady pulse you can clap along to.',
      'Tempo is how fast the beats go. In Scratch, the Music extension has "set tempo to 60".',
      '"play drum (1) Snare Drum for 0.25 beats" plays a short drum hit. Inside a loop, it becomes a groove!',
      'If notes have no time between them, they crash into a messy noise. Beats give each note its own space.',
    ],
    vocab: {
      Rhythm: 'A pattern of sounds in time.',
      Beat: 'The steady pulse of music.',
      Tempo: 'How fast the music goes.',
      Instrument: 'A thing that makes music, like a drum or a piano.',
      Note: 'One musical sound.',
      'Music Extension': 'Scratch blocks for drums and notes.',
    },
    guided: {
      intro: 'Building a Drum Machine.',
      steps: [
        'Open the starter. The Music extension is already added.',
        'The drummer has: when green flag clicked → set tempo to 90 → repeat 4 → play drum Bass for 0.5 beats.',
        'Add "play drum Closed Hi-Hat for 0.5 beats" after the bass inside the loop.',
        'Add key scripts: when 1 key pressed → play note 60 for 0.5 beats (piano).',
      ],
    },
    handsOn: {
      intro: 'Copy the rhythm card in the beat maker, then make your own groove. Press Play to hear it.',
      activity: {
        type: 'beat-maker',
        title: 'Beat maker',
        prompt: 'Match the target rhythm (shown with dots), then press Check. Use Play to listen.',
        instruments: ['Bass drum', 'Snare', 'Hi-hat'],
        steps: 8,
        target: [
          [1, 0, 0, 0, 1, 0, 0, 0],
          [0, 0, 1, 0, 0, 0, 1, 0],
          [1, 1, 1, 1, 1, 1, 1, 1],
        ],
      },
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-22-drum-machine.sb3',
      starterNote: 'A drummer sprite with the Music extension and a simple bass loop.',
      usesMusic: true,
      steps: ['Add a hi-hat to the loop.', 'Make keys 1, 2, 3 and 4 play four different instruments.', 'Try different tempos.'],
      expected: 'A steady 4-beat loop plus at least 2 keys that play instruments.',
    },
    challenge: {
      task: 'Virtual Keyboard Band: make a 4-instrument soundboard (piano, trumpet, drum kit, guitar) on keys 1, 2, 3 and 4.',
      criteria: ['A steady drum loop plays.', 'At least 2 keys play instruments.', 'Notes have beat lengths, so it does not sound messy.'],
    },
    debug: {
      intro: 'The music sounds like a messy crash. Which block is the problem?',
      activity: bug('Messy music', 'Find the problem block, then choose the fix.', ['forever', '    play drum Snare for 0 beats', 'end'], 1, ['Give it a length like 0.5 beats', 'Remove the forever loop', 'Change Snare to Bass'], 'With 0 beats, the drums pile up with no space between them.', true),
    },
    check: quiz([
      q('What is tempo?', ['How fast the music goes', 'How loud it is', 'The name of a drum'], 0),
      q('Which block plays a drum hit?', ['play drum for 0.25 beats', 'move 10 steps', 'next costume'], 0),
      q('Note 60 is…', ['Middle C', 'A drum', 'A colour'], 0),
    ]),
    expected: 'A playable musical soundboard with a looping drum track.',
  },
  {
    week: 23,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (greeting card) + ordering + find the error',
    adaptation: NO_CANVA,
    explain: [
      'A greeting card is made for someone special. That person is your audience.',
      'Think about what they love: colours, jokes, songs. Make it for them!',
      'Keep the message big and easy to read. Too much small text over moving sprites is hard to read.',
      'Clicks can make surprises: "when this sprite clicked" can open an envelope and start the party.',
    ],
    vocab: {
      Audience: 'The people who will see your work.',
      Greeting: 'A friendly message, like "Happy Birthday".',
      Message: 'What you want to say.',
      Layout: 'Where things are placed on the screen.',
      Celebration: 'A happy party moment.',
    },
    guided: {
      intro: 'Pop-Up Card Blueprint.',
      steps: [
        'Open the starter. There is an envelope sprite and a balloon sprite.',
        'Envelope: when this sprite clicked → switch costume to open → broadcast "surprise".',
        'Balloon: when I receive surprise → show → glide 2 secs to x: 0 y: 150.',
        'Add a big message with "say Happy Birthday, Grandma! for 3 seconds".',
      ],
    },
    handsOn: {
      intro: 'Order the steps for designing a great card.',
      activity: order('Card design steps', 'Put the design steps in order.', ['Choose who the card is for', 'Think about what they love', 'Write a short, clear message', 'Add animation and music', 'Test it and make the text easy to read']),
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-23-greeting-card.sb3',
      starterNote: 'An envelope that you can click and a balloon that is hidden at the start.',
      steps: ['Make the envelope open when clicked.', 'Make balloons rise using "when I receive surprise".', 'Add a short, big message and a sound.', 'Extension: add a replay button.'],
      expected: 'Clicking the envelope reveals a celebration with a message, music and animation.',
    },
    challenge: {
      task: 'Personalized Greeting Card: build a Thank You, Happy Birthday or Best Friend card for a real person, with a message, music and a click surprise.',
      criteria: ['It is clear who the card is for.', 'The message is easy to read.', 'Clicking makes something happen.'],
    },
    debug: {
      intro: 'The balloons never appear when the envelope opens.',
      activity: bug('Missing balloons', 'Find the bug in the Balloon script.', ['when I receive surprise', 'glide 2 secs to x: 0 y: 150'], 0, ['Add "show" before the glide', 'Change 150 to 1500', 'Delete the glide'], 'The balloon is hidden at the start, so it needs "show" before it can be seen.', true),
    },
    check: quiz([
      q('Who is your audience?', ['The person who will see your card', 'The computer', 'Nobody'], 0),
      q('How do you make the message easy to read?', ['Big, short text', 'Lots of tiny text', 'Hide the text'], 0),
      q('Which block starts something when you click a sprite?', ['when this sprite clicked', 'forever', 'pen down'], 0),
    ]),
    expected: 'An interactive greeting card with a clear message for a chosen person, music and a click surprise.',
  },
  {
    week: 24,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (quiz) + predict the output + find the error',
    explain: [
      '"ask What is 2 + 2? and wait" shows a question and waits for the player to type.',
      'The answer is saved in the "answer" block. We compare it with "answer = 4".',
      '"if … then … else" has two paths: one for right answers and one for wrong answers.',
      'Be careful! " dog" with a space is not the same as "dog". Ask players to type carefully, or keep answers short.',
    ],
    vocab: {
      Question: 'Something you ask.',
      Answer: 'What the player types back.',
      Feedback: 'A message that tells you how you did.',
      'If-Else': 'Do one thing if true, another thing if false.',
      'Game Show': 'A game where people answer questions.',
    },
    guided: {
      intro: 'Two-Choice Quiz Structure.',
      steps: [
        'Open the starter. The host asks "What colour is the sky?".',
        'Add "if answer = blue then … else …".',
        'In "then": say Correct! for 2 seconds and change score by 1.',
        'In "else": say Good try! It is blue. for 2 seconds.',
      ],
    },
    handsOn: {
      intro: 'Predict what the quiz host says.',
      activity: mc('Predict the host', 'Read the script and choose what happens.', [
        q('The player types "4". What does the host say?', ['Bingo!', 'Try again!', 'Nothing'], 0, undefined, ['ask What is 2 + 2? and wait', 'if answer = 4 then', '    say Bingo!', 'else', '    say Try again!']),
        q('The player types "5". What does the host say?', ['Bingo!', 'Try again!', 'Nothing'], 1, undefined, ['ask What is 2 + 2? and wait', 'if answer = 4 then', '    say Bingo!', 'else', '    say Try again!']),
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-24-quiz-host.sb3',
      starterNote: 'A quiz host sprite with an "ask and wait" block and a score variable.',
      steps: ['Finish question 1 with if-else.', 'Add questions 2 and 3.', 'Set score to 0 at the start and say the final score at the end.'],
      expected: 'A 3-question quiz that cheers right answers, gives hints for wrong ones and keeps score.',
    },
    challenge: {
      task: 'Trivia Challenge Creator: write and code a 3-question quiz about animals, space or superheroes.',
      criteria: ['My quiz has 3 questions.', 'Right answers get a cheer.', 'Wrong answers get a helpful hint.', 'Bonus: it keeps score.'],
    },
    debug: {
      intro: 'Every answer is marked wrong, even "blue"! Look closely.',
      activity: bug('Always wrong', 'Find the bug.', ['ask What colour is the sky? and wait', 'if answer = bleu then', '    say Correct!', 'else', '    say Try again!'], 1, ['Fix the spelling to "blue"', 'Delete the else', 'Change the question'], 'The correct answer was spelled "bleu", so "blue" never matches.', true),
    },
    check: quiz([
      q('Which block shows a question and waits?', ['ask and wait', 'say for 2 seconds', 'wait 1 seconds'], 0),
      q('Where is the typed answer stored?', ['In the "answer" block', 'In the backdrop', 'Nowhere'], 0),
      q('What does "else" do?', ['Runs when the condition is false', 'Runs every time', 'Stops the quiz'], 0),
    ]),
    expected: 'An interactive 3-question trivia quiz with instant feedback.',
  },
  {
    week: 25,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (own project) + checklist + feedback',
    adaptation: NO_CANVA,
    explain: [
      'Coding is a creative tool, like a paintbrush or an instrument. Art and code belong together!',
      'Today you choose your favourite creative project (art, music, card or quiz) and polish it for the festival.',
      'Polishing means checking the title, the instructions and the sound levels, and fixing little bugs.',
    ],
    vocab: {
      Festival: 'A celebration where people share their work.',
      Expo: 'An exhibition where projects are shown.',
      Artist: 'Someone who makes art.',
      Curator: 'Someone who chooses what goes in a show.',
      Polish: 'Small fixes that make work look and feel great.',
    },
    guided: {
      intro: 'Project Polish Checklist.',
      steps: ['Open your chosen project from your computer (or keep working on one saved here).', 'Add a clear title on the first screen.', 'Add instructions: what should the viewer click or press?', 'Check every sound is not too loud.'],
    },
    handsOn: {
      intro: 'Tick each polish step when it is done.',
      activity: checklist('Festival polish', 'Tick each item when it is true for your project.', ['My project has a title.', 'It has instructions for the viewer.', 'Sounds are a good volume.', 'It starts the same way every time.', 'I downloaded a copy (.sb3).']),
    },
    environment: {
      kind: 'scratch',
      steps: ['Open your favourite project from Weeks 20–24.', 'Polish it using the checklist.', 'Optional: combine two projects, like adding your Week 22 music to your Week 24 quiz.', 'Download your finished project.'],
      expected: 'A polished creative project that combines code with art, music or writing.',
    },
    challenge: {
      task: 'Exhibition Setup and Peer Testing: show your project to someone, try theirs, and leave a "Kind & Cool" note.',
      criteria: ['My project combines at least two creative things (like art and music).', 'I tested someone else’s project.', 'I wrote a kind and helpful note.'],
      activity: { type: 'feedback', title: 'Kind & Cool notes', prompt: 'Write what you liked and one idea to make it even cooler.', sampleFeedback: ['Kind: your mandala colours are beautiful!', 'Cool idea: add a drum beat when it draws.'] },
    },
    debug: {
      intro: 'Is it OK for art and code to go together?',
      activity: tf('Art and code', 'True or false?', [
        ['Coding can be used to make art and music.', true],
        ['Artists never use computers.', false, 'Many artists use code to make art.'],
        ['Polishing means fixing small things so your project feels great.', true],
      ]),
    },
    check: quiz([
      q('What is a curator?', ['Someone who chooses what goes in a show', 'A kind of bug', 'A loop'], 0),
      q('What should a project have for a festival?', ['A title and instructions', 'No sound at all', 'Hidden sprites only'], 0),
      q('Which is a "Kind & Cool" note?', ['"Nice colours! Maybe add a sound."', '"Boring."', '"Delete it."'], 0),
    ]),
    expected: 'A polished creative computing portfolio piece, shared at your own mini festival.',
  },
];

