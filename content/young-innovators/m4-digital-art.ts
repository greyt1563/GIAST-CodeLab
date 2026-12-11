import type { LessonContent } from '../../src/courses/types';
import { bug, checklist, match, mc, q, quiz, sort } from '../helpers';

const NO_PYTHON_YET =
  'GIAST approved change: the PDF teaches Python Turtle in Weeks 29–30. Python is not taught until Week 58, so this lesson keeps the same geometry, angle, repetition and procedural-art goals and teaches them with Scratch Pen. No Python code is shown or required.';
const NO_CANVA = 'Canva Kids is not used; all artwork is made in Scratch so no extra account or external service is needed.';

/** Young Innovators Module 4: Digital Art, Math & Generative Design (Weeks 26–34). Source: Young Innovators PDF pages 42–50. */
export const lessons: LessonContent[] = [
  {
    week: 26,
    platform: 'scratch-pen',
    activityLabel: 'Composition canvas (layers) + Scratch workspace + find the error',
    adaptation: NO_CANVA,
    explain: [
      'Composition is how you arrange things in a picture. Artists use layers: background (far away), midground and foreground (close up).',
      'In Scratch, sprites sit on layers. "go to front layer" brings a sprite forward; "go back 1 layers" sends it backwards.',
      'A focal point is where the eye looks first. Make it stand out with contrast: light against dark, or complementary colours like blue and orange.',
      'Parallax: far-away layers move slower than near layers. That creates a feeling of depth.',
    ],
    vocab: {
      Composition: 'How parts of a picture are arranged.',
      Layer: 'A level in front of or behind other things.',
      Foreground: 'The part closest to you.',
      Background: 'The part furthest away.',
      Contrast: 'A strong difference, like light and dark.',
      'Focal Point': 'Where the eye looks first.',
    },
    guided: {
      intro: 'Layer ordering.',
      steps: ['Open the starter: mountains, a tree, a deer and a sun.', 'Mountains: go to back layer. The sun: go back 1 layers so it sits behind the mountains.', 'Tree: midground. Deer: go to front layer.', 'Parallax: forever → mountains change x by 0.5, tree by 1, deer by 2.'],
    },
    handsOn: {
      intro: 'Palette Generator: build a layered landscape and try different colour palettes and moods.',
      activity: { type: 'pattern-art', mode: 'composition', title: 'Layered landscape', prompt: 'Choose a palette, order the layers (back to front) and move the focal point. Find a composition where the focal point stands out.', goal: 'Put the sky at the back, hills in the middle, the tree in front, and choose a contrasting palette.' },
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-26-layers.sb3',
      starterNote: 'Mountains, a sun, a tree and a deer in the wrong layer order.',
      steps: ['Fix the layer order with "go to front/back layer" and "go back 1 layers".', 'Add parallax scrolling with different speeds per layer.', 'Make clicking an element reveal a small ambient animation (birds, a twinkle).'],
      expected: 'A layered landscape with correct depth, parallax motion and click reveals.',
    },
    challenge: {
      task: 'Build an interactive parallax-scrolling art scene where clicking elements reveals subtle ambient animations.',
      criteria: ['Background, midground and foreground are clear.', 'Layers move at different speeds.', 'At least 2 clickable reveals.'],
    },
    debug: {
      intro: 'The distant sun appears in front of the nearby tree.',
      activity: bug('Sun in front', 'Find the script that puts the sun in the wrong layer.', ['Sun: when green flag clicked', 'Sun: go to front layer', 'Tree: when green flag clicked', 'Tree: go back 1 layers'], 1, ['Change the sun to "go to back layer"', 'Delete the tree script', 'Make the sun bigger'], 'Far-away things belong on back layers.', true),
    },
    check: quiz([
      q('Which part of a picture is closest to the viewer?', ['Foreground', 'Background', 'Sky'], 0),
      q('Which block sends a sprite behind others?', ['go to back layer', 'go to front layer', 'show'], 0),
      q('In parallax, far layers move…', ['slower', 'faster', 'not at all, always'], 0),
    ]),
    expected: 'A multi-layered digital landscape with depth and dynamic perspective.',
  },
  {
    week: 27,
    platform: 'scratch-pen',
    activityLabel: 'Polygon explorer (exterior angles) + Scratch Pen workspace + find the error',
    explain: [
      'To draw a regular polygon, the pen turns by the exterior angle at each corner. Exterior angle = 360 ÷ number of sides.',
      'Triangle 120°, square 90°, pentagon 72°, hexagon 60°, octagon 45°.',
      'Universal polygon formula: repeat (sides) → move (length) steps, turn (360 / sides) degrees.',
      'Stars: turn more than you need. repeat 5 → move 100, turn 144 makes a 5-pointed star (5 × 144 = 720, two full turns).',
    ],
    vocab: {
      Polygon: 'A closed shape with straight sides.',
      'Exterior Angle': 'How far you turn at each corner: 360 ÷ sides.',
      Degrees: 'Units for measuring angles.',
      Vertices: 'The corners of a shape.',
      'Pen Extension': 'Scratch blocks that draw lines.',
    },
    guided: {
      intro: 'The universal polygon formula.',
      steps: ['Make a variable "sides".', 'erase all → pen down → repeat (sides) → move 80 steps → turn (360 / sides) degrees.', 'Set sides to 3, 5, 8. Watch each shape appear.', 'Try repeat 5, turn 144. A star!'],
    },
    handsOn: {
      intro: 'Polygon explorer: draw each target using the exterior-angle rule. Then try the star challenge.',
      activity: { type: 'polygon', mode: 'star', title: 'Polygon and star explorer', prompt: 'Set sides and turn angle, then Draw. Close every shape.', targets: [{ label: 'Pentagon', sides: 5 }, { label: 'Octagon', sides: 8 }, { label: '5-pointed star', sides: -5 }] },
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-27-polygon-architect.sb3',
      starterNote: 'A pen sprite with a "sides" variable and key 3 already drawing a triangle.',
      usesPen: true,
      steps: ['Make keys 3 to 8 draw the matching regular polygon using the universal formula.', 'Make key S draw a star.', 'Extension: a "sides" slider from 3 to 60: watch the polygon become a circle.'],
      expected: 'Pressing keys 3–8 draws the matching regular polygon; S draws a star.',
    },
    challenge: {
      task: 'Build a Polygon Architect machine: keys 3 to 8 instantly draw the matching regular polygon.',
      criteria: ['Uses one formula, not six separate scripts.', 'Every polygon closes perfectly.', 'I can explain why the turn is 360 ÷ sides.'],
    },
    debug: {
      intro: 'This triangle does not close. It turns the interior angle instead of the exterior angle.',
      activity: bug('Open triangle', 'Find the wrong angle.', ['repeat 3', '    move 100 steps', '    turn 60 degrees', 'end'], 2, ['Change 60 to 120 (360 ÷ 3)', 'Change repeat 3 to repeat 6', 'Change 100 to 60'], '60° is the inside angle. The pen must turn the exterior angle, 120°.', true),
    },
    check: quiz([
      q('Exterior angle of a hexagon?', ['60°', '90°', '120°'], 0),
      q('Exterior angle of an octagon?', ['45°', '60°', '72°'], 0),
      q('Why does repeat 5, turn 144 make a star?', ['It turns 720° in total, crossing over itself', 'It is a pentagon', 'It never closes'], 0),
    ]),
    expected: 'A universal polygon and star generator controlled by keys.',
  },
  {
    week: 28,
    platform: 'scratch-pen',
    activityLabel: 'Symmetry painter (4-way kaleidoscope) + tessellation canvas + Scratch Pen',
    explain: [
      'Reflection flips a shape like a mirror: a point at (x, y) reflects across the y-axis to (−x, y).',
      'Rotation turns a shape around a centre. Translation slides it without turning.',
      'A tessellation covers a surface with shapes that leave no gaps and do not overlap. Squares, triangles and hexagons tessellate.',
      'For a honeycomb, offset every other row by half a hexagon’s width.',
    ],
    vocab: {
      Tessellation: 'A tiling pattern with no gaps and no overlaps.',
      Symmetry: 'When a shape matches itself after a flip or turn.',
      Reflection: 'A mirror flip.',
      Translation: 'Sliding without turning.',
      Interlocking: 'Fitting together like puzzle pieces.',
    },
    guided: {
      intro: 'A drawing mirror.',
      steps: ['Sprite 1 follows the mouse with pen down.', 'Sprite 2: forever → go to x: (0 − mouse x) y: (mouse y) → its pen is down too.', 'Draw on the right; the left draws the mirror image.', 'Add sprites 3 and 4 at (mouse x, −mouse y) and (−mouse x, −mouse y) for 4-way symmetry.'],
    },
    handsOn: {
      intro: 'Paint in one quarter; the kaleidoscope reflects it into all four.',
      activity: { type: 'symmetry', title: '4-way kaleidoscope', prompt: 'Paint at least 16 squares. Watch the reflections.', size: 12, mirror: 'both', minCells: 16 },
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-28-kaleidoscope.sb3',
      starterNote: 'Four pen sprites. Only the first one draws; the reflections are missing.',
      usesPen: true,
      steps: ['Give sprites 2, 3 and 4 the reflected coordinates.', 'Make all four draw while the mouse is down.', 'Bonus: a hexagon stamp script that tessellates a honeycomb.'],
      expected: 'Drawing in one quadrant draws symmetric copies in all four.',
    },
    challenge: {
      task: 'Build a 4-quadrant digital kaleidoscope, and a tessellation that tiles the stage with no gaps.',
      criteria: ['All four quadrants mirror correctly.', 'My tessellation has no gaps or overlaps.', 'I can explain reflection and translation.'],
      activity: { type: 'pattern-art', mode: 'tessellation', title: 'Tessellation tester', prompt: 'Pick a shape and tile the canvas. Which shapes tessellate with no gaps?', goal: 'Find all three regular shapes that tessellate on their own.' },
    },
    debug: {
      intro: 'The mirrored drawing is skewed. One coordinate is wrong.',
      activity: bug('Skewed mirror', 'The mirror should reflect across the vertical centre line.', ['forever', '    go to x: (mouse x) y: (0 − mouse y)'], 1, ['Use x: (0 − mouse x) y: (mouse y)', 'Use x: (mouse x) y: (mouse y)', 'Use x: 0 y: 0'], 'Reflecting across the vertical line flips x, not y.', true),
    },
    check: quiz([
      q('Reflect (50, 20) across the vertical axis.', ['(−50, 20)', '(50, −20)', '(20, 50)'], 0),
      q('Which shape tessellates on its own?', ['Regular hexagon', 'Circle', 'Regular pentagon'], 0),
      q('Translation means…', ['sliding without turning', 'flipping', 'growing'], 0),
    ]),
    expected: 'A 4-way symmetry kaleidoscope and a tessellation canvas.',
  },
  {
    week: 29,
    platform: 'scratch-pen',
    activityLabel: 'Scratch Pen workspace (turtle geometry) + matching + find the error',
    approvedChange: NO_PYTHON_YET,
    overrides: {
      objectives: [
        'Understand turtle geometry: drawing by moving forward and turning, like the Scratch Pen sprite.',
        'Translate between coordinate commands (go to x, y) and heading commands (move, turn right, turn left).',
        'Build geometric vector illustrations through guided command sequences in Scratch Pen.',
      ],
      extension: 'Add style to your blueprint with "set pen color to" and "set pen size to 5" blocks.',
      coaching: 'Keep it friendly: every Scratch Pen drawing is just "move" and "turn". Act it out by walking and turning on the floor.',
    },
    explain: [
      'Turtle geometry is drawing by giving a "turtle" (our pen sprite) simple commands: move forward, turn right, turn left. The turtle has a heading: the direction it faces.',
      'Coordinates say WHERE to go (go to x: 100 y: 50). Turtle commands say HOW to move from where you are (move 100, turn 90).',
      'Every shape is a sequence of moves and turns. A house = square base + triangle roof + rectangle door + a circle window (a circle is many tiny moves and turns: repeat 36 → move 5, turn 10).',
    ],
    vocab: {
      Turtle: 'A drawing cursor that moves and turns, like the Scratch pen sprite.',
      Vector: 'A movement with a length and a direction.',
      Forward: '"move (n) steps" in the direction you face.',
      Turn: 'Rotate right (clockwise) or left (anticlockwise).',
      Heading: 'The direction the turtle is facing (Scratch "direction").',
      Angle: 'How much to turn, in degrees.',
    },
    guided: {
      intro: 'From coordinates to turtle moves.',
      steps: ['Point in direction 90 (facing right). Pen down.', 'move 100 → turn right 90 → move 100 → turn right 90 … a square, without any x/y!', 'The same square with coordinates needs 4 different "go to" blocks.', 'Turtle moves are easier to repeat in a loop.'],
    },
    handsOn: {
      intro: 'Match each turtle command to its Scratch Pen block.',
      activity: match('Turtle commands in Scratch', 'Match each turtle idea to a Scratch block.', [
        ['Forward 100', 'move 100 steps'],
        ['Turn right 90', 'turn ↻ 90 degrees'],
        ['Turn left 45', 'turn ↺ 45 degrees'],
        ['Start drawing', 'pen down'],
        ['Stop drawing', 'pen up'],
        ['Face up', 'point in direction 0'],
      ], 'Turtle idea', 'Scratch block'),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-29-turtle-house.sb3',
      starterNote: 'A turtle-shaped pen sprite that already draws the square base of a house.',
      usesPen: true,
      steps: ['Add the triangle roof (turns of 120°).', 'Add a rectangular door.', 'Add a round window: repeat 36 → move 3, turn 10.', 'Use pen up to travel between parts without stray lines.'],
      expected: 'A clean house blueprint: square base, triangle roof, door and round window.',
    },
    challenge: {
      task: 'Code a clean architectural blueprint of a house (square base, triangular roof, rectangular door, circular window) with turtle moves.',
      criteria: ['All four parts are drawn.', 'No stray lines (pen up between parts).', 'Shapes close neatly.'],
    },
    debug: {
      intro: 'The roof is drawn upside down inside the house.',
      activity: bug('Upside-down roof', 'The turtle is on the top-left corner facing right. Find the wrong turn.', ['pen down', 'turn ↻ 60 degrees', 'move 100 steps', 'turn ↺ 120 degrees', 'move 100 steps'], 1, ['Turn ↺ 60 degrees first (left, to point up), then ↻ 120 at the peak', 'Delete the first turn', 'Change 100 to 60'], 'Turning right from facing right points the turtle down into the house.', true),
    },
    check: quiz([
      q('What is the turtle’s heading?', ['The direction it faces', 'Its colour', 'Its size'], 0),
      q('Which draws a circle-like shape?', ['repeat 36: move 5, turn 10', 'repeat 4: move 100, turn 90', 'move 360'], 0),
      q('Why pen up between parts?', ['To avoid stray lines', 'To erase', 'To change colour'], 0),
    ]),
    expected: 'A precise house blueprint drawn with turtle-style Scratch Pen commands.',
  },
  {
    week: 30,
    platform: 'scratch-pen',
    activityLabel: 'Scratch Pen workspace (loop sunburst) + predict + find the error',
    approvedChange: NO_PYTHON_YET + ' The PDF’s indentation lesson is taught as "blocks inside the loop’s mouth".',
    overrides: {
      objectives: [
        'Use the Scratch "repeat N" loop to replace long, repetitive drawing scripts.',
        'Understand that only the blocks inside the loop’s "mouth" are repeated.',
        'Build efficient geometric patterns, starbursts and spiral visualizers using Scratch Pen loops.',
      ],
      extension: 'Cycle through a 4-colour palette during the loop: use "item ((counter mod 4) + 1) of colours" with a list of 4 colours, or "change pen color by 25".',
      coaching: 'Show the block connection: the loop block has a mouth that hugs the code inside. Only hugged blocks repeat.',
    },
    explain: [
      'Typing (or dragging) the same move and turn 12 times is slow and error-prone. "repeat 12" does it for you.',
      'Only the blocks inside the loop’s mouth repeat. A block placed after the loop runs once, at the end.',
      'Repeating a shape while turning a little each time makes a sunburst: repeat 36 → (draw a square) → turn 10 degrees.',
    ],
    vocab: {
      'For Loop': 'A loop that runs a set number of times (Scratch "repeat").',
      Range: 'How many times the loop runs (the repeat number).',
      Indentation: 'In Scratch, being inside the loop’s mouth.',
      Iteration: 'One run through the loop.',
      Syntax: 'The rules for how code is put together.',
    },
    guided: {
      intro: 'Condense a dodecagon.',
      steps: ['The starter draws a 12-sided shape with 24 blocks.', 'Replace them with: repeat 12 → move 40 steps, turn 30 degrees.', 'Wrap the dodecagon in another loop: repeat 36 → (dodecagon) → turn 10 degrees.', 'Add "change pen color by 5" in the outer loop.'],
    },
    handsOn: {
      intro: 'Predict what each loop draws.',
      activity: mc('Predict the drawing', 'Read each script.', [
        q('What does this draw?', ['A square', 'A triangle', 'A line'], 0, undefined, ['repeat 4', '    move 100 steps', '    turn 90 degrees', 'end']),
        q('How many times does "change pen color" run?', ['Once', '12 times', '0 times'], 0, undefined, ['repeat 12', '    move 40 steps', '    turn 30 degrees', 'end', 'change pen color by 10']),
        q('What does this draw?', ['A sunburst of 36 squares', 'One square', 'A circle of dots'], 0, undefined, ['repeat 36', '    repeat 4', '        move 80 steps', '        turn 90 degrees', '    end', '    turn 10 degrees', 'end']),
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-30-sunburst.sb3',
      starterNote: 'A pen sprite that draws a dodecagon with a long, unrolled 24-block script.',
      usesPen: true,
      steps: ['Condense the dodecagon into a repeat loop.', 'Build a sunburst by repeating the shape with a 10° turn.', 'Add colour cycling.'],
      expected: 'A colourful sunburst drawn by nested loops with very few blocks.',
    },
    challenge: {
      task: 'Create a Sunburst or floral pattern by repeating a polygon while rotating 10 degrees each cycle.',
      criteria: ['Uses a loop inside a loop.', 'At least 30 rotations.', 'Colours change during the drawing.'],
    },
    debug: {
      intro: 'Only one side is drawn 12 times in the same place, then one big turn happens.',
      activity: bug('Outside the mouth', 'Find the block that should be inside the loop.', ['repeat 12', '    move 40 steps', 'end', 'turn 30 degrees'], 3, ['Move "turn 30 degrees" inside the loop under "move 40 steps"', 'Change 12 to 1', 'Delete the loop'], 'The turn sits outside the loop’s mouth, so it runs only once.', true),
    },
    check: quiz([
      q('Which blocks repeat?', ['Only those inside the loop’s mouth', 'All blocks in the script', 'Only the last block'], 0),
      q('repeat 12 → move 40, turn 30. What shape?', ['Dodecagon (12 sides)', 'Square', 'Triangle'], 0),
      q('Why use loops?', ['Fewer blocks and fewer mistakes', 'They are slower', 'Scratch needs them'], 0),
    ]),
    expected: 'An algorithmic geometric sunburst made with Scratch Pen loops.',
  },
  {
    week: 31,
    platform: 'scratch-pen',
    activityLabel: 'Generative art canvas (procedural trees) + Scratch Pen workspace + find the error',
    overrides: { extension: 'Add wind: make branches gently sway by adding a small changing angle (e.g. turn by (5 × sin of timer)).' },
    explain: [
      'Procedural art is made by rules, not drawn by hand. Change the rules or the random numbers and you get a new picture every time.',
      'A tree rule: draw a branch, then draw two smaller branches from its tip, one turned left and one turned right. Repeat for each smaller branch.',
      'Decay: each new branch is, say, 0.7 times as long. A smaller decay makes bushy, short trees.',
      'Always set a depth limit (e.g. 5 levels). Without a limit, branches multiply forever and freeze the computer.',
    ],
    vocab: {
      Procedural: 'Made by following rules in code.',
      Generative: 'Creating new results each time it runs.',
      Emergence: 'Complex patterns that come from simple rules.',
      Algorithm: 'Step-by-step rules.',
      Branching: 'Splitting into two or more paths.',
      Seed: 'A starting value that controls randomness.',
    },
    guided: {
      intro: 'An organic branch algorithm in Scratch (with a custom block).',
      steps: ['Make a block "branch (length) (depth)" (My Blocks, run without screen refresh).', 'Inside: if depth > 0 then → move length → turn ↺ 25 → branch (length × 0.7) (depth − 1) → turn ↻ 50 → branch (length × 0.7) (depth − 1) → turn ↺ 25 → move (0 − length).', 'Call branch (60) (5) from the green flag.'],
    },
    handsOn: {
      intro: 'Tree Sprout Experiment: change branch decay, angle and depth to grow different tree species.',
      activity: { type: 'pattern-art', mode: 'generative', title: 'Procedural tree lab', prompt: 'Change the sliders and press Grow. Grow 3 different-looking trees.', goal: 'Grow a tall tree, a bushy tree and a wide tree.' },
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-31-procedural-tree.sb3',
      starterNote: 'A pen sprite with a "branch" custom block that draws one level of a tree.',
      usesPen: true,
      steps: ['Make the branch block call itself for smaller branches (with a depth limit).', 'Use pick random for angles and lengths.', 'Draw a forest of 5 trees at random x positions with random colours.'],
      expected: 'A forest of procedural trees that looks different every time.',
    },
    challenge: {
      task: 'Build a generative forest: an entire forest of procedural trees with random heights, branch counts and foliage colours.',
      criteria: ['Every run makes a different forest.', 'Branching has a depth limit.', 'I can explain the branching rule.'],
    },
    debug: {
      intro: 'Runaway branching: the project freezes.',
      activity: bug('Runaway branches', 'Find the missing safety rule.', ['define branch (length) (depth)', '    move (length) steps', '    turn ↺ 25 degrees', '    branch (length × 0.7) (depth − 1)', '    turn ↻ 50 degrees', '    branch (length × 0.7) (depth − 1)'], 0, ['Wrap everything in "if depth > 0 then"', 'Make the length bigger', 'Remove the turns'], 'Without "if depth > 0", the block keeps calling itself forever.', true),
    },
    check: quiz([
      q('What makes procedural art different each run?', ['Random numbers in the rules', 'Drawing by hand', 'Using one colour'], 0),
      q('Branch decay 0.5 instead of 0.8 gives…', ['shorter, bushier trees', 'taller trees', 'the same tree'], 0),
      q('Why limit depth?', ['To stop endless branching', 'To change colour', 'To make it slower'], 0),
    ]),
    expected: 'A procedural organic forest generator.',
  },
  {
    week: 32,
    platform: 'scratch-pen',
    activityLabel: 'Interactive art canvas (proximity) + Scratch workspace + find the error',
    overrides: { extension: 'Optional and only with a grown-up’s permission: try the Scratch Video Sensing extension, which runs locally in your browser, to make ripples when you wave. Nothing is recorded or uploaded by GIAST CodeLab.' },
    explain: [
      'Interactive art responds to the viewer. The art changes when you move the mouse, click or press keys.',
      'Proximity is how close something is. "distance to mouse-pointer" gives a number: small when close, big when far.',
      'Use distance to scale effects: size = 200 − distance, so particles grow as the mouse comes near.',
      'Performance: creating hundreds of clones on every mouse move causes lag. Limit how many you create.',
    ],
    vocab: {
      'Interactive Art': 'Art that responds to people.',
      Proximity: 'How near something is.',
      Velocity: 'Speed and direction of movement.',
      'Distance Metric': 'A number measuring how far apart two things are.',
      Responsive: 'Reacting to what the user does.',
    },
    guided: {
      intro: 'Responsive particles.',
      steps: ['Make 30 clones of a jellyfish at random positions.', 'Each clone: forever → if distance to mouse-pointer < 80 then point away from the mouse and move 4 steps.', 'Else glide gently back home.', 'Set ghost effect to (distance to mouse-pointer ÷ 2) for a glowing fade.'],
    },
    handsOn: {
      intro: 'Explore interactive art: move your pointer over the canvas. Change the settings to see how proximity drives the effect.',
      activity: { type: 'pattern-art', mode: 'interactive', title: 'Proximity art', prompt: 'Move the pointer (or tap) over the canvas. Change the radius and effect, then capture 2 different designs.', goal: 'Find settings where particles flee from the pointer and others where they are attracted.' },
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-32-interactive-eye.sb3',
      starterNote: 'An eye sprite and a particle sprite. The eye does not track the mouse yet.',
      steps: ['Make the eye point towards the mouse-pointer.', 'Make it blink (costume change) when clicked.', 'Make particles scatter when the mouse comes close, with a limit of 40 clones.'],
      expected: 'An eye that follows the pointer and particles that react to proximity without lag.',
    },
    challenge: {
      task: 'Build an interactive digital museum installation where the visitor’s actions create ripples, chimes and colour shifts.',
      criteria: ['Reacts to at least 2 kinds of input.', 'Uses a distance or proximity value.', 'Runs smoothly without lag.'],
    },
    debug: {
      intro: 'The art stutters: hundreds of particles are created on every mouse move.',
      activity: bug('Particle flood', 'Find the line that creates too many clones.', ['forever', '    if mouse down? then', '    create clone of Particle', '    end'], 2, ['Only create a clone inside the "if mouse down?" and add "wait 0.05" (or a clone counter limit)', 'Delete "forever"', 'Make particles bigger'], 'The clone block is outside the "if", so it runs every frame, creating clones non-stop.', true),
    },
    check: quiz([
      q('"distance to mouse-pointer" is small when…', ['the mouse is close', 'the mouse is far', 'the sprite is hidden'], 0),
      q('What causes lag in interactive art?', ['Creating too many clones', 'Using one sprite', 'Using colour effects once'], 0),
      q('Responsive art…', ['reacts to the viewer', 'never changes', 'only plays music'], 0),
    ]),
    expected: 'A responsive digital art installation.',
  },
  {
    week: 33,
    platform: 'scratch',
    activityLabel: 'Beat sequencer (rhythm + visuals) + Scratch Music workspace + find the error',
    explain: [
      'Tempo is measured in BPM (beats per minute). At 60 BPM, each beat lasts 1 second; at 120 BPM, half a second.',
      'Synchronise visuals to music by using music blocks for timing ("play drum for 1 beats") instead of separate "wait" blocks, which slowly drift.',
      'Synesthesia is when one sense triggers another, like seeing colours when you hear music. Code can do this: each note triggers a colour burst.',
      'Pitch is how high or low a note is. In Scratch, note 60 is middle C; higher numbers are higher notes.',
    ],
    vocab: {
      Rhythm: 'A pattern of sounds in time.',
      'Tempo (BPM)': 'Speed of the music in beats per minute.',
      Beat: 'One pulse of the music.',
      Synthesizer: 'An instrument that makes sounds electronically.',
      Synesthesia: 'One sense triggering another, like sound making colour.',
      Pitch: 'How high or low a note sounds.',
    },
    guided: {
      intro: 'A pulsing beat box.',
      steps: ['Speaker sprite: when flag clicked → set tempo to 120 → forever → change size by 20 → play drum Bass for 0.5 beats → change size by −20 → play drum Hi-hat for 0.5 beats.', 'The size changes are locked to the drum timing.', 'Add a light sprite that flashes on each beat.'],
    },
    handsOn: {
      intro: 'Rhythm Sequencer: build a 4-beat drum loop. The lights flash on each step.',
      activity: { type: 'beat-maker', title: 'Sound and light sequencer', prompt: 'Make a beat with a kick on beats 1 and 3 and a snare on 2 and 4. Press Play to hear it and see the lights. Then press Check.', instruments: ['Kick', 'Snare', 'Hi-hat', 'Clap'], steps: 8, target: [[1, 0, 0, 0, 1, 0, 0, 0], [0, 0, 1, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]] },
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-33-beat-box.sb3',
      starterNote: 'A speaker sprite with the Music extension and a beat that drifts out of sync with its flashing light.',
      usesMusic: true,
      steps: ['Fix the drift by timing the light with music beats instead of "wait".', 'Make keys A–G play notes 60–71 and trigger a firework burst of clones.', 'Extension: a mini rhythm game with falling notes.'],
      expected: 'A soundboard where notes trigger visual bursts that stay perfectly in time.',
    },
    challenge: {
      task: 'Create an interactive musical experience or DJ soundboard where notes or drums trigger generative visual bursts.',
      criteria: ['At least 4 sound triggers.', 'Each sound triggers a visual.', 'Visuals stay in time with the music.'],
    },
    debug: {
      intro: 'The flashing light slowly drifts out of time with the drum.',
      activity: bug('Audio drift', 'Find the line that causes the drift.', ['Drum: forever → play drum Bass for 0.5 beats', 'Light: forever → change color effect by 50', 'Light: wait 0.27 seconds'], 2, ['Time the light with the beat (e.g. "when I receive Beat" broadcast by the drum each beat)', 'Change 0.27 to 2', 'Remove the drum'], 'At 120 BPM half a beat is 0.25 s, and wait times drift anyway. Sync visuals to the music itself.'),
    },
    check: quiz([
      q('At 60 BPM, how long is one beat?', ['1 second', '0.5 seconds', '2 seconds'], 0),
      q('Which keeps visuals in sync best?', ['Triggering visuals from the music blocks or beat broadcasts', 'Separate guessed wait times', 'Random waits'], 0),
      q('Note 72 compared with note 60 is…', ['higher', 'lower', 'the same'], 0),
    ]),
    expected: 'An interactive synesthetic music visualizer and soundboard.',
  },
  {
    week: 34,
    platform: 'scratch-pen',
    activityLabel: 'Scratch workspace (portfolio piece) + artist statement planner + readiness checklist',
    adaptation: NO_CANVA,
    overrides: { extension: 'Take screenshots of your generative creations (or download the .sb3 files) and arrange a class art catalogue on paper or in a shared slide made by your teacher.' },
    explain: [
      'Curating means choosing your best work and presenting it well.',
      'An artist statement explains: the title, the medium (Scratch Pen, clones, music…), the hidden math or rule, and what it means to you.',
      'Critique is thoughtful feedback using criteria, not just "I like it".',
    ],
    vocab: {
      Curate: 'Choose and present the best work.',
      'Artist Statement': 'A short text explaining your artwork.',
      Exhibition: 'A public show of work.',
      Critique: 'Thoughtful feedback based on criteria.',
      Portfolio: 'A collection of your best work.',
    },
    guided: {
      intro: 'Writing an artist statement.',
      steps: ['Title: "Sunburst Engine".', 'Medium: Scratch Pen, nested loops.', 'Hidden rule: repeat 36 squares, turning 10° each time (36 × 10 = 360).', 'Meaning: "It looks like the sun rising over my school."'],
    },
    handsOn: {
      intro: 'Exhibition readiness check.',
      activity: checklist('Gallery readiness', 'Tick each check.', ['The canvas clears when the project starts (erase all).', 'It looks good in full screen.', 'Interactive prompts are visible.', 'My artist statement is written.', 'I downloaded my .sb3.']),
    },
    environment: {
      kind: 'scratch',
      steps: ['Open your best artwork from Weeks 26–33.', 'Polish it and add a title.', 'Download the final version.'],
      expected: 'A polished signature artwork ready for the gallery walk.',
    },
    challenge: {
      task: 'Finalize and exhibit your signature digital artwork, with an artist statement. Explain the code to visitors.',
      criteria: ['The artwork runs cleanly from the green flag.', 'The statement explains the hidden rule.', 'I gave a critique to someone else using criteria.'],
      activity: { type: 'planner', title: 'Artist statement placard', prompt: 'Write your museum placard.', fields: [{ label: 'Title', hint: '' }, { label: 'Computational medium', hint: 'e.g. Scratch Pen, nested loops, clones' }, { label: 'The hidden math or rule', hint: 'e.g. exterior angle 360 ÷ sides', long: true }, { label: 'What it means', hint: '', long: true }] },
    },
    debug: {
      intro: 'Which is a useful critique?',
      activity: sort('Critique quality', 'Sort each comment.', ['Useful critique', 'Not useful'], [['The colours have strong contrast, so the focal point stands out.', 0], ['The star turns 144° so it closes perfectly; maybe add a slider.', 0], ['It is nice.', 1], ['Mine is better.', 1]]),
    },
    check: quiz([
      q('What goes in an artist statement?', ['Title, medium, hidden rule and meaning', 'Only your name', 'Your password'], 0),
      q('What does curate mean?', ['Choose and present the best work', 'Delete everything', 'Copy someone else'], 0),
      q('A good critique uses…', ['criteria and specific details', 'only "nice"', 'insults'], 0),
    ]),
    expected: 'A curated digital art portfolio piece and museum placard.',
  },
];

