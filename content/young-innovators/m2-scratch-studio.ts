import type { LessonContent } from '../../src/courses/types';
import { bug, checklist, fill, match, mc, order, q, quiz, sort, tf } from '../helpers';

/** Young Innovators Module 2: Scratch Creative Studio (Weeks 7–16). Source: Young Innovators PDF pages 21–30. */
export const lessons: LessonContent[] = [
  {
    week: 7,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (coordinates) + matching + find the error',
    explain: [
      'The Scratch stage is a coordinate grid. x goes from −240 (left edge) to 240 (right edge). y goes from −180 (bottom) to 180 (top).',
      'The centre is the origin: (0, 0). "go to x: 100 y: 50" puts a sprite right and up from the centre.',
      'Using numbers instead of dragging means your sprites land in exactly the same place every time.',
      'Each sprite has its own scripts. Several sprites can react to the green flag or to being clicked.',
    ],
    vocab: {
      'Coordinates (X, Y)': 'Two numbers that give a position: x across, y up.',
      Stage: 'The 480 × 360 area where sprites appear.',
      Sprite: 'A character or object with its own scripts.',
      'Origin (0, 0)': 'The centre of the stage.',
      Motion: 'Blue blocks that move and turn sprites.',
    },
    guided: {
      intro: 'Placing sprites with coordinates.',
      steps: ['Open the starter. Click the Explorer sprite and look at x and y below the stage.', 'Add "go to x: 0 y: 0". Click it: the sprite jumps to the centre.', 'Add "glide 1 secs to x: 200 y: 150". It glides to the top right.', 'Add "glide 1 secs to random position". Then clamp it: if x > 240, set x to 240.'],
    },
    handsOn: {
      intro: 'Coordinate Scavenger Hunt: match each landmark to its coordinates.',
      activity: match('Map coordinates', 'The stage is 480 wide (x −240…240) and 360 tall (y −180…180).', [
        ['Centre of the stage', '(0, 0)'],
        ['Top-right corner', '(240, 180)'],
        ['Bottom-left corner', '(−240, −180)'],
        ['Halfway up, on the left edge', '(−240, 0)'],
        ['Right of centre, near the bottom', '(150, −150)'],
      ], 'Landmark', 'Coordinates'),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-07-harbor-map.sb3',
      starterNote: 'An adventure map backdrop with a magnifying-glass Explorer sprite and two other sprites.',
      steps: ['Make the Explorer glide to 4 secret landmarks: (−180, 120), (150, 100), (160, −120), (−150, −110).', 'Make the Boat patrol left and right forever with "glide" blocks.', 'Make the Lighthouse say hello when clicked.', 'Extension: a coordinate readout: say (join "X: " (x position)).'],
      expected: 'The Explorer visits 4 landmarks by numbers, the Boat patrols and the Lighthouse greets visitors.',
    },
    challenge: {
      task: 'Build an interactive Explorer’s Harbor with at least 3 sprites that greet visitors and patrol using coordinates.',
      criteria: ['At least 3 sprites with scripts.', 'Positions are set with x and y numbers, not dragging.', 'At least one sprite reacts to a click.'],
    },
    debug: {
      intro: 'The bird flies off the top of the stage forever. Find the inverted y value.',
      activity: bug('Flying off the top', 'The bird should glide down to the ground at y = −150.', ['when green flag clicked', 'go to x: 0 y: 150', 'glide 2 secs to x: 0 y: 1500'], 2, ['Change y: 1500 to y: −150', 'Change x: 0 to x: 1500', 'Delete "go to x: 0 y: 150"'], 'y = 1500 is far above the top (180). The ground is at y = −150.', true),
    },
    check: quiz([
      q('Where is (0, 0)?', ['The centre of the stage', 'The top-left corner', 'Off screen'], 0),
      q('What is the largest x on the stage?', ['180', '240', '480'], 1),
      q('Which block moves smoothly to a point?', ['glide 1 secs to x: y:', 'go to x: y:', 'change size by 10'], 0),
    ]),
    expected: 'A multi-sprite harbour scene where every position is set with coordinates.',
  },
  {
    week: 8,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (broadcasts) + ordering + find the error',
    explain: [
      'Sprites can send messages to each other. "broadcast Lights On" shouts a message; every script that starts with "when I receive Lights On" runs.',
      'The sender does not need to know who is listening. That keeps sprites independent (decoupled).',
      'Messages make chain reactions: Runner 1 finishes and broadcasts "Pass Baton"; Runner 2 starts when it receives it.',
      '"broadcast and wait" pauses the sender until all receivers have finished.',
    ],
    vocab: {
      Broadcast: 'Send a message to all sprites.',
      Receive: 'React when a message arrives.',
      Message: 'The name of the signal being sent.',
      Trigger: 'What starts a script.',
      Concurrency: 'Several scripts running at the same time.',
    },
    guided: {
      intro: 'Stage switchboard.',
      steps: ['Button sprite: when this sprite clicked → broadcast Lights On.', 'Stage: when I receive Lights On → switch backdrop to bright.', 'Lamp: when I receive Lights On → switch costume to glowing.', 'One click, two reactions!'],
    },
    handsOn: {
      intro: 'Relay race: order the scripts so the baton passes from runner to runner.',
      activity: order('Relay race chain', 'Order the events in the chain reaction.', ['Green flag: Runner 1 runs its lap', 'Runner 1 broadcasts "Pass Baton 1"', 'Runner 2 receives "Pass Baton 1" and runs', 'Runner 2 broadcasts "Pass Baton 2"', 'Runner 3 receives "Pass Baton 2" and runs to the finish']),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-08-relay.sb3',
      starterNote: 'Three runner sprites and a "Pass Baton 1" message. Runner 1 is coded; Runners 2 and 3 are not.',
      steps: ['Make Runner 2 start when it receives "Pass Baton 1".', 'Create a new message "Pass Baton 2" and finish the chain with Runner 3.', 'Make Runner 3 say "We win!" at the finish line.'],
      expected: 'Clicking the green flag starts a three-runner relay where each runner starts only after the previous one finishes.',
    },
    challenge: {
      task: 'Create a theatre scene: clicking the Director triggers a 3-part comedy skit between at least 3 actors using broadcasts.',
      criteria: ['Every broadcast has a matching "when I receive".', 'The skit happens in the right order.', 'There are no orphaned messages (sent but never received).'],
    },
    debug: {
      intro: 'Two sprites keep triggering each other forever and the project never stops.',
      activity: bug('Endless ping-pong', 'Find the line that causes the infinite loop.', ['Sprite A: when I receive Ping', 'Sprite A:     say Pong for 1 seconds', 'Sprite A:     broadcast Pong', 'Sprite B: when I receive Pong', 'Sprite B:     broadcast Ping'], 4, ['Remove Sprite B’s "broadcast Ping" or only send it a set number of times', 'Add another broadcast', 'Change the say time to 0'], 'Each sprite sends a message that makes the other send one back: a loop with no ending.', true),
    },
    check: quiz([
      q('Which block runs when a message arrives?', ['when I receive', 'broadcast', 'forever'], 0),
      q('What does "broadcast and wait" do?', ['Waits until all receivers finish', 'Sends nothing', 'Deletes the message'], 0),
      q('Why are broadcasts useful?', ['Sprites can coordinate without knowing each other’s code', 'They make sprites bigger', 'They stop all scripts'], 0),
    ]),
    expected: 'A coordinated multi-character scene driven by broadcast and receive pairs.',
  },
  {
    week: 9,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (animation states) + predict + find the error',
    explain: [
      'Smooth animation needs the right frame rate. A wait of about 0.08–0.1 seconds between costumes gives roughly 10–12 frames per second.',
      'Separate your scripts: one script moves the sprite, another animates it. They run at the same time (in parallel) from two "when green flag clicked" hats.',
      'Characters have states: Idle (breathing), Walking and Celebrating. Each state uses different costumes.',
      'When a sprite points left it can flip upside down. Fix it with "set rotation style left-right".',
    ],
    vocab: {
      'Frame Rate': 'How many pictures are shown each second.',
      Costume: 'One picture of a sprite.',
      'Walk Cycle': 'The repeating costumes of a walk.',
      'Idle State': 'What a character does while waiting.',
      Kinematics: 'The study of how things move.',
    },
    guided: {
      intro: 'Separating movement and animation.',
      steps: ['Script 1 (movement): when flag clicked → forever → if key right arrow pressed then change x by 4.', 'Script 2 (animation): when flag clicked → forever → if key right arrow pressed then next costume, wait 0.08 seconds, else switch costume to idle.', 'Both run in parallel. The sprite moves and animates smoothly.'],
    },
    handsOn: {
      intro: 'Predict how the animation will look.',
      activity: mc('Predict the animation', 'Choose what happens.', [
        q('There is no wait between costume changes. What do you see?', ['A smooth walk', 'A blur that flickers too fast', 'Nothing moves'], 1, undefined, ['forever', '    next costume', 'end']),
        q('The wait is 2 seconds. What do you see?', ['A very slow, jerky walk', 'A blur', 'A smooth walk'], 0, undefined, ['forever', '    next costume', '    wait 2 seconds', 'end']),
        q('About how many frames per second is "wait 0.1 seconds"?', ['1', '10', '100'], 1),
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-09-runner.sb3',
      starterNote: 'A runner sprite with 4 walk costumes and an idle costume. It moves, but the animation stutters.',
      steps: ['Tune the walk wait time to remove the stutter.', 'Add an Idle state (switch to idle when no key is pressed).', 'Add a Celebrating state when you press space.', 'Set rotation style to left-right so it never flips upside down.'],
      expected: 'A runner with smooth walk, idle and celebrate states that never turns upside down.',
    },
    challenge: {
      task: 'Design and animate an original creature with 3 states: Idle (breathing), Walking and Celebrating.',
      criteria: ['Movement and animation are in separate scripts.', 'At least 3 animation states.', 'No stutter, freezing or upside-down flips.'],
    },
    debug: {
      intro: 'The character flips upside down when walking left.',
      activity: fill('Upside-down fix', 'Choose the missing set-up block.', ['when green flag clicked', null, 'point in direction 90'], ['set rotation style left-right'], ['turn 180 degrees', 'hide'], true),
    },
    check: quiz([
      q('Why use two separate scripts for movement and animation?', ['They can run in parallel and stay simple', 'Scratch needs it', 'It makes it slower'], 0),
      q('Which block stops upside-down flipping?', ['set rotation style left-right', 'turn 180 degrees', 'next costume'], 0),
      q('What is an idle state?', ['What a character does while waiting', 'A crash', 'A sound'], 0),
    ]),
    expected: 'A tri-state animated character with smooth transitions.',
  },
  {
    week: 10,
    platform: 'scratch',
    activityLabel: 'Scratch Pen workspace (loops) + predict + find the error',
    explain: [
      'Iteration means repeating. Scratch has three loop types: "repeat N" (a set number of times), "repeat until <condition>" (until something becomes true) and "forever".',
      'Loops add up changes. "repeat 36: turn 10 degrees" turns 36 × 10 = 360 degrees: a full circle.',
      'A "repeat until" loop must be able to finish. If the condition can never become true, it loops forever and can freeze the game.',
    ],
    vocab: {
      Iteration: 'One pass through a loop; or repeating in general.',
      'Finite Loop': 'A loop that ends.',
      'Infinite Loop': 'A loop that never ends.',
      Termination: 'When a loop stops.',
      Transformation: 'A change, like a turn or colour shift.',
    },
    guided: {
      intro: 'A generative spiral.',
      steps: ['Open the starter (the Pen extension is ready).', 'Build: erase all → pen down → repeat 36 → move 10 steps, turn 10 degrees, change pen color by 5.', 'Run it: a colourful circle! 36 × 10 = 360.', 'Change "move 10" to use a variable that grows each time: a spiral.'],
    },
    handsOn: {
      intro: 'Calculate what each loop adds up to.',
      activity: mc('Loop maths', 'Work out the total change.', [
        q('How many degrees does the sprite turn in total?', ['36', '360', '3600'], 1, undefined, ['repeat 36', '    turn 10 degrees', 'end']),
        q('How far does it move in total?', ['50', '250', '500'], 2, undefined, ['repeat 50', '    move 10 steps', 'end']),
        q('When does this loop stop?', ['After 10 times', 'When score is 10 or more', 'Never'], 1, undefined, ['repeat until score > 9', '    change score by 1', 'end']),
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-10-loop-lightshow.sb3',
      starterNote: 'A pen sprite with a long, unrolled 40-block script and keys 1–3 waiting for loop patterns.',
      usesPen: true,
      steps: ['Shrink the 40-block script into a short repeat loop.', 'Key 1: draw a circle (repeat 36, turn 10).', 'Key 2: draw a star (repeat 5, move 100, turn 144).', 'Key 3: use "repeat until" to draw until the sprite touches the edge.'],
      expected: 'A loop lightshow where keys 1, 2 and 3 draw different patterns, using at least two loop types.',
    },
    challenge: {
      task: 'Build a Loop Lightshow: keys 1, 2 and 3 start different geometric loop algorithms.',
      criteria: ['At least two different loop types.', 'Every loop terminates when it should.', 'No lag or freezing.'],
    },
    debug: {
      intro: 'This loop never ends and the project freezes.',
      activity: bug('Impossible condition', 'Find the line that makes the loop endless.', ['set count to 0', 'repeat until count = 10', '    change count by 3', 'end'], 2, ['Change by 1 (or test "count > 9")', 'Set count to 100 first', 'Remove "set count to 0"'], 'Counting 0, 3, 6, 9, 12… skips 10, so "count = 10" is never true.', true),
    },
    check: quiz([
      q('Which loop stops when a condition becomes true?', ['repeat until', 'forever', 'repeat 10'], 0),
      q('repeat 4 → turn 90 degrees. Total turn?', ['90', '360', '4'], 1),
      q('What causes an infinite loop?', ['A stop condition that can never be true', 'Too few blocks', 'A big sprite'], 0),
    ]),
    expected: 'A multi-pattern algorithmic visualizer with at least two loop types.',
  },
  {
    week: 11,
    platform: 'scratch',
    activityLabel: 'Scratch Pen workspace (nested loops) + trace + find the error',
    explain: [
      'A nested loop is a loop inside another loop. The inner loop finishes completely every time the outer loop runs once.',
      'Total runs = outer count × inner count. Outer repeat 4, inner repeat 6 → 24 runs of the inside blocks.',
      'Nested loops make grids (rows × columns) and mandalas (rotate a shape many times).',
      'In a grid, reset x at the start of each row, or everything piles up in one corner.',
    ],
    vocab: {
      'Nested Loop': 'A loop inside another loop.',
      'Outer Loop': 'The loop on the outside.',
      'Inner Loop': 'The loop inside.',
      Matrix: 'A grid of rows and columns.',
      Multiplier: 'Outer count × inner count = total runs.',
    },
    guided: {
      intro: 'A 3 × 3 grid of stamps.',
      steps: ['go to x: −100 y: 100.', 'Outer: repeat 3 (rows) → set x to −100 → inner: repeat 3 (columns) → stamp, change x by 100.', 'After the inner loop: change y by −100 (next row down).', '3 × 3 = 9 stamps!'],
    },
    handsOn: {
      intro: 'Mandala Architect: draw a flower with an outer loop wrapping an inner shape.',
      activity: { type: 'polygon', mode: 'flower', title: 'Mandala architect', prompt: 'Choose the petal shape (inner loop sides) and how many times to repeat it (outer loop). Make the three target mandalas.', targets: [{ label: 'Outer 6 × triangle', sides: 3 }, { label: 'Outer 12 × square', sides: 4 }, { label: 'Outer 8 × hexagon', sides: 6 }] },
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-11-nested-grid.sb3',
      starterNote: 'A tile sprite with the Pen extension and a broken grid script (stamps pile up).',
      usesPen: true,
      steps: ['Fix the grid so it stamps 4 rows × 6 columns = 24 tiles.', 'Make a mandala: repeat 12 → (repeat 6: move 40, turn 60) → turn 30.', 'Change pen colour in the outer loop.'],
      expected: 'A 4 × 6 tile mosaic and a 12-petal mandala.',
    },
    challenge: {
      task: 'Create a generative textile pattern, galaxy starburst or tile mosaic powered by a two-level nested loop.',
      criteria: ['My script has a loop inside a loop.', 'I can calculate the total number of runs.', 'The pattern is neat (no piled-up stamps).'],
    },
    debug: {
      intro: 'Every stamp lands in one column. The inner loop forgets something.',
      activity: bug('Piled-up stamps', 'Find the missing reset.', ['go to x: −150 y: 100', 'repeat 4', '    repeat 6', '        stamp', '        change x by 60', '    end', '    change y by −60', 'end'], 6, ['Add "set x to −150" at the start of each row (before the inner loop)', 'Change 60 to 600', 'Remove the outer loop'], 'Without resetting x, each new row starts where the last row ended, off to the right.', true),
    },
    check: quiz([
      q('Outer repeat 4, inner repeat 6. How many times do the inner blocks run?', ['10', '24', '46'], 1),
      q('Which loop finishes first each time round?', ['The inner loop', 'The outer loop', 'Neither'], 0),
      q('Outer repeat 12 with turn 30 each time. Total turn?', ['30', '360', '42'], 1),
    ]),
    expected: 'A generative nested mandala and an algorithmic tile mosaic.',
  },
  {
    week: 12,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (decisions) + truth table + find the error',
    explain: [
      'A Boolean is a value that is either true or false.',
      'Compare with < , = and > (e.g. keys > 0). Combine conditions with AND (both must be true), OR (at least one true) and NOT (flips true and false).',
      '"if … then … else" picks one of two branches. You can nest if-else blocks to make more branches, like a decision tree.',
    ],
    vocab: {
      Boolean: 'A value that is true or false.',
      Condition: 'A test that gives true or false.',
      'If-Else': 'Choose one of two paths.',
      'Operator (AND/OR/NOT)': 'Blocks that combine or flip conditions.',
      Branch: 'One path a program can take.',
    },
    guided: {
      intro: 'Smart door system.',
      steps: ['Variable: keys.', 'forever → if <keys > 0> and <touching Door?> then switch costume to open, else if touching Door? then say You need a golden key!', 'Test with keys = 0 and keys = 1.'],
    },
    handsOn: {
      intro: 'Boolean truth table duel: decide if each compound condition is true.',
      activity: tf('Compound conditions', 'keys = 1, touching door = true, health = 0. True or false?', [
        ['keys > 0 AND touching door', true],
        ['keys > 0 AND health > 0', false, 'health > 0 is false, so AND is false.'],
        ['keys > 0 OR health > 0', true, 'OR needs only one part true.'],
        ['NOT touching door', false],
        ['health = 0 OR keys = 5', true],
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-12-smart-door.sb3',
      starterNote: 'A hero, a door, a golden key and a "keys" variable. The door logic is missing.',
      steps: ['Make the key add 1 to "keys" and hide when touched.', 'Code the door with "if <keys > 0> and <touching Hero?> then … else …".', 'Add a third branch: a guard who asks a question with three possible answers.'],
      expected: 'The door only opens when the hero has a key; otherwise it says what is needed.',
    },
    challenge: {
      task: 'Program a branching mystery story or character conversation with 3 different endings based on the player’s choices.',
      criteria: ['At least one AND or OR operator.', 'At least 3 outcome paths.', 'Each path works when tested.'],
    },
    debug: {
      intro: 'The player loses health in the safe zone and gains health in the lava!',
      activity: bug('Inverted condition', 'Find the inverted line.', ['forever', '    if touching Safe Zone? then', '        change health by −1', '    if touching Lava? then', '        change health by 1'], 2, ['Swap the two changes: −1 in lava, +1 (or nothing) in the safe zone', 'Delete the forever loop', 'Change Lava to Safe Zone'], 'The actions are attached to the wrong conditions.', true),
    },
    check: quiz([
      q('AND is true when…', ['both parts are true', 'at least one part is true', 'both are false'], 0),
      q('NOT true = ?', ['true', 'false', 'maybe'], 1),
      q('score = 7. Is "score > 5 or score < 2" true?', ['Yes', 'No'], 0),
    ]),
    expected: 'An interactive decision adventure with multi-tier logic branching.',
  },
  {
    week: 13,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (variables and state) + fill in + find the error',
    explain: [
      'A variable stores a value that can change: score, lives, coins, or even a word.',
      'Scope: "For all sprites" (global) can be used by every sprite. "For this sprite only" (local) belongs to one sprite, like each enemy’s own speed.',
      'Initialize variables when the game starts (set lives to 3, set score to 0), or old values carry over.',
      'A threshold is a value that triggers a change: when lives = 0, broadcast Game Over.',
    ],
    vocab: {
      Variable: 'A named storage box for a value.',
      State: 'The current situation of the game, stored in variables.',
      Initialization: 'Setting starting values.',
      Scope: 'Which sprites can use a variable.',
      Counter: 'A variable that counts.',
      Threshold: 'A value that triggers an event.',
    },
    guided: {
      intro: 'Lives and score state.',
      steps: ['Stage: when flag clicked → set score to 0 → set lives to 3.', 'Player: if touching Hazard → change lives by −1 → go back to start.', 'Stage: wait until lives = 0 → broadcast Game Over.', 'Watch the variable monitors on the stage change.'],
    },
    handsOn: {
      intro: 'Fill in the missing state blocks.',
      activity: fill('Game state script', 'Choose the block for each blank.', ['when green flag clicked', null, null, 'wait until lives = 0', null], ['set score to 0', 'set lives to 3', 'broadcast Game Over'], ['change lives by 1', 'hide variable score'], true),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-13-health-score.sb3',
      starterNote: 'A player, falling hazards and coins, with "score" and "lives" variables already created.',
      steps: ['Initialize score and lives on the green flag.', 'Hazards take 1 life; coins add 10 score.', 'Broadcast Game Over at lives = 0 and You Win at score = 100.', 'Extension: a combo multiplier variable.'],
      expected: 'A game that tracks score and lives, with working win and loss states.',
    },
    challenge: {
      task: 'Build a multi-variable game prototype tracking score and a decreasing health bar, with clear win and loss states.',
      criteria: ['At least two variables.', 'All variables are initialized on the green flag.', 'Win and loss states trigger at thresholds.'],
    },
    debug: {
      intro: 'Zombie Score: the score from the last game comes back to life!',
      activity: bug('Zombie score', 'Find what is missing.', ['when green flag clicked', 'set lives to 3', 'forever', '    if touching Coin? then change score by 10'], 1, ['Add "set score to 0" next to "set lives to 3"', 'Delete "set lives to 3"', 'Change 10 to 0'], 'Score is never reset, so it continues from the last game.', true),
    },
    check: quiz([
      q('A variable used by every sprite is…', ['global ("for all sprites")', 'local ("this sprite only")', 'a costume'], 0),
      q('Why initialize variables?', ['So each game starts fresh', 'To make them local', 'To hide them'], 0),
      q('What is a threshold?', ['A value that triggers a change', 'A loop', 'A sound'], 0),
    ]),
    expected: 'A dynamic score and health game engine.',
  },
  {
    week: 14,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (clones) + ordering + find the error',
    explain: [
      'A clone is a copy of a sprite made while the project runs. The original is the parent.',
      '"create clone of myself" makes a copy. "when I start as a clone" runs only in clones. "delete this clone" removes it.',
      'Scratch allows about 300 clones. If clones never delete themselves, the project slows down or stops making new ones.',
      'Usually the parent hides and acts as a factory, spawning clones that do the work.',
    ],
    vocab: {
      Clone: 'A copy of a sprite made while running.',
      'Parent Sprite': 'The original sprite that makes clones.',
      Instance: 'One individual copy.',
      Lifecycle: 'A clone’s life: created, does its job, deleted.',
      'Delete Clone': 'Remove a clone when it is finished.',
    },
    guided: {
      intro: 'Falling raindrops.',
      steps: ['Parent: when flag clicked → hide → forever → create clone of myself → wait 0.3 seconds.', 'Clone: when I start as a clone → go to x: (pick random −220 to 220) y: 180 → show.', 'Clone: repeat until y position < −170 → change y by −5.', 'Clone: delete this clone.'],
    },
    handsOn: {
      intro: 'Order a clone’s lifecycle.',
      activity: order('Clone lifecycle', 'Order the clone script.', ['when I start as a clone', 'go to x: (pick random −220 to 220) y: 180', 'show', 'repeat until y position < −170: change y by −5', 'delete this clone']),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-14-raindrops.sb3',
      starterNote: 'A raindrop parent sprite and a firework sprite. Clones are created but never deleted.',
      steps: ['Add "delete this clone" so drops vanish at the bottom.', 'Give each clone a random speed and size.', 'Make the firework burst into 20 spark clones when clicked.'],
      expected: 'Continuous falling clones that delete themselves, plus a 20-spark firework burst.',
    },
    challenge: {
      task: 'Build a shooting gallery or space interceptor with continuous waves of spawned targets.',
      criteria: ['Targets are clones with their own positions or speeds.', 'Clones delete themselves.', 'The game stays smooth after a minute of play.'],
    },
    debug: {
      intro: 'After 30 seconds the rain stops appearing. Why?',
      activity: mc('Clone limit', 'The clone script moves drops down but never deletes them.', [q('What is happening?', ['The 300-clone limit is reached because old clones are never deleted', 'Rain is finished', 'The backdrop is full'], 0, 'Add "delete this clone" when a drop leaves the stage.'), q('Where should "delete this clone" go?', ['After the drop reaches the bottom', 'Before "show"', 'In the parent’s forever loop'], 0)]),
    },
    check: quiz([
      q('Which hat block runs only for clones?', ['when I start as a clone', 'when green flag clicked', 'when this sprite clicked'], 0),
      q('Why delete clones?', ['To stay under the clone limit and keep the game fast', 'To change colour', 'It is not needed'], 0),
      q('The parent sprite usually…', ['hides and creates clones', 'is deleted', 'plays music'], 0),
    ]),
    expected: 'A clone-powered particle generator or arcade interceptor.',
  },
  {
    week: 15,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (multi-bug project) + debugging log + ordering',
    explain: [
      'Debug like a scientist: Observe the symptom, form a Hypothesis, Isolate the part, Test, then Verify the fix.',
      'Instrumentation means adding temporary checks, like "say (join debug x: (x position))" or showing variable monitors.',
      'Isolate by detaching blocks or disabling scripts one at a time until the bug disappears.',
      'Keep a debugging log: symptom, root cause, fix, and how you verified it.',
    ],
    vocab: {
      'Root Cause': 'The real reason a bug happens.',
      Isolate: 'Test one part on its own.',
      Hypothesis: 'A smart guess you can test.',
      Instrumentation: 'Temporary code that shows what is happening.',
      Log: 'A written record.',
    },
    guided: {
      intro: 'Debug monitor demo.',
      steps: ['Symptom: the score jumps by 20.', 'Hypothesis: two scripts both add points.', 'Instrument: add "say (join debug: (score))" in each script.', 'Isolate: detach one script. Score now goes up by 10: hypothesis confirmed.', 'Fix and verify.'],
    },
    handsOn: {
      intro: 'Put the scientific debugging steps in order.',
      activity: order('Scientific debugging', 'Order the steps.', ['Observe the symptom', 'Form a hypothesis', 'Isolate the suspicious script', 'Test the fix', 'Verify and record in the log']),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-15-bug-hospital.sb3',
      starterNote: 'A "critically ill" game with three bugs: a broken collision, a score leak and a clone leak.',
      steps: ['Play and write down the symptoms.', 'Use say-debug blocks and variable monitors to investigate.', 'Fix all three bugs and verify each one.', 'Extension: a "D" key that shows debug info.'],
      expected: 'All three bugs fixed, with a log entry for each.',
    },
    challenge: {
      task: 'Restore the broken game to 100% and write a debugging case study log.',
      criteria: ['Three bugs fixed.', 'Each log entry has symptom, root cause and fix.', 'Each fix was verified by testing.'],
      activity: { type: 'planner', title: 'Debugging log', prompt: 'Record each bug.', fields: [{ label: 'Bug 1: symptom → root cause → fix', hint: 'e.g. score +20 → two scripts adding points → removed duplicate', long: true }, { label: 'Bug 2: symptom → root cause → fix', hint: '', long: true }, { label: 'Bug 3: symptom → root cause → fix', hint: '', long: true }] },
    },
    debug: {
      intro: 'Race condition: two sprites broadcast at the same moment and a message is missed.',
      activity: mc('Race condition', 'Sprite A broadcasts "Start Level" and Sprite B broadcasts "Reset" at the same moment on the green flag. Sometimes the level starts before the reset is finished.', [q('Which fix makes the order reliable?', ['Use "broadcast Reset and wait" before broadcasting "Start Level" from one place', 'Add more broadcasts', 'Make the sprites bigger'], 0, '"broadcast and wait" guarantees the reset finishes first.')]),
    },
    check: quiz([
      q('What is a hypothesis in debugging?', ['A smart guess you can test', 'The final fix', 'A sprite'], 0),
      q('Which is instrumentation?', ['A temporary say block showing a variable', 'A music block', 'A new backdrop'], 0),
      q('Why keep a debugging log?', ['To remember causes and fixes', 'To make the game longer', 'It is not useful'], 0),
    ]),
    expected: 'A fully repaired project with a debugging case study log.',
  },
  {
    week: 16,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (milestone project) + checklist + feedback',
    explain: [
      'Your Module 2 milestone combines everything: coordinates, broadcasts, animation, loops, conditions, variables and clones.',
      'An alpha test means letting others try an early version. Collect 2 compliments and 1 improvement.',
      'A release candidate is a version you think is ready, after fixing what testers found.',
    ],
    vocab: {
      Synthesis: 'Combining many ideas into one.',
      'Alpha Test': 'An early test by other people.',
      Milestone: 'An important checkpoint project.',
      'Release Candidate': 'A version that might be final.',
      Portfolio: 'A collection of your best work.',
    },
    guided: {
      intro: 'What makes an "Innovating" project?',
      steps: ['Applying: it works and uses broadcasts, variables and collisions.', 'Innovating: it adds an original mechanic, clean code and thoughtful design.', 'Check the rubric: functionality 40%, code and variables 30%, creativity 15%, presentation 15%.'],
    },
    handsOn: {
      intro: 'Pre-launch QA: tick each check.',
      activity: checklist('Pre-launch QA', 'Tick each item when it passes.', ['The green flag resets everything.', 'Instructions are shown on screen.', 'It uses broadcast messaging.', 'It uses variables.', 'It uses collisions or conditions.', 'I downloaded a .sb3 copy.']),
    },
    environment: {
      kind: 'scratch',
      steps: ['Open your best Module 2 work or start fresh.', 'Combine broadcasts, animation, variables and collision logic.', 'Run the QA checklist, then download your release candidate.'],
      expected: 'An original multi-sprite project combining broadcasts, animation, variables and collisions.',
    },
    challenge: {
      task: 'Finalize an original multi-sprite project with broadcasts, animation, variables and collision logic. Present how it works.',
      criteria: ['Broadcast messaging is used correctly.', 'Animation is smooth.', 'Variables track state.', 'Collisions or conditions work.'],
      activity: { type: 'feedback', title: 'Alpha test notes', prompt: 'Record feedback from testers (or give it): 2 compliments and 1 improvement.', sampleFeedback: ['Compliment: the clone fireworks look amazing.', 'Improvement: the jump is too low to reach the platform.'] },
    },
    debug: {
      intro: 'Final QA: which problem would you fix first?',
      activity: sort('Fix priority', 'Sort each issue.', ['Fix before release', 'Nice to have later'], [['The game crashes when you press space', 0], ['Score does not reset', 0], ['Instructions are missing', 0], ['I want a second costume for the hat', 1], ['I would like extra background music', 1]]),
    },
    check: quiz([
      q('What is an alpha test?', ['An early test by other people', 'The final exam', 'A type of loop'], 0),
      q('What does a release candidate mean?', ['A version that might be final', 'A broken version', 'A plan'], 0),
      q('Which counts most in the rubric?', ['Functionality', 'Presentation', 'Creativity'], 0),
    ]),
    expected: 'A completed original Scratch Studio milestone project.',
  },
];

