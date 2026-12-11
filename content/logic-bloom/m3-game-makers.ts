import type { LessonContent } from '../../src/courses/types';
import { bug, checklist, fill, match, mc, order, q, quiz, sort, tf } from '../helpers';

/** Logic Bloom Module 3: Game Makers (Weeks 13–19). Source: Logic Bloom PDF pages 23–29. */
export const lessons: LessonContent[] = [
  {
    week: 13,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (default project) + matching',
    approvedChange: 'Because GIAST CodeLab uses Scratch from Week 7, this lesson is a deeper tour of Scratch rather than a first move from ScratchJr. Learning goals are unchanged.',
    overrides: {
      objectives: [
        'Find every part of the Scratch editor: Stage, Sprite pane, Backdrop pane, Block Palette and Scripts Area.',
        'Stack blocks vertically, from top to bottom, so they lock together and run in order.',
        'Combine Motion blocks with Looks blocks to build an interactive character playground.',
      ],
      misconception: 'Leaving a gap between blocks so they are not joined, then wondering why only the first block runs.',
    },
    explain: [
      'Scratch has five main areas: the Stage, the Sprite pane (your characters), the Backdrop pane (scenes), the Block Palette (all the blocks) and the Scripts Area (where you build code).',
      'Blocks only work together when they snap. If there is a gap, they are two separate scripts.',
      'You can add new sprites with the cat button and new backdrops with the picture button at the bottom right.',
    ],
    vocab: {
      Scratch: 'The block coding editor we use.',
      'Sprite Pane': 'The list of characters in your project.',
      Palette: 'The list of blocks you can drag from.',
      'Scripts Area': 'The space where you build code.',
      Backdrop: 'The background picture of the stage.',
    },
    guided: {
      intro: 'First Scratch Code in the full studio.',
      steps: [
        'Drag "when green flag clicked" into the Scripts Area.',
        'Snap "move 10 steps" underneath, then "say Hello! for 2 seconds".',
        'Use the "Choose a Backdrop" button to pick a playground.',
        'Press the green flag. Your sprite moves and says hello!',
      ],
    },
    handsOn: {
      intro: 'Match each part of the Scratch editor to its job.',
      activity: match('Scratch editor tour', 'Choose the job of each area.', [
        ['Block Palette', 'All the blocks, sorted by colour'],
        ['Scripts Area', 'Where you snap blocks into scripts'],
        ['Sprite pane', 'Shows every character in the project'],
        ['Backdrop pane', 'Where you pick the stage background'],
        ['Stage', 'Where the project runs'],
      ]),
    },
    environment: {
      kind: 'scratch',
      steps: [
        'Add a backdrop and a second sprite.',
        'Make one sprite patrol: repeat 4 → move 100 steps, wait 0.5 seconds, turn 90 degrees.',
        'Make it greet visitors: when this sprite clicked → say Welcome to my playground! for 2 seconds.',
      ],
      expected: 'A playground backdrop with a sprite that patrols when the green flag is clicked and says hello when clicked.',
    },
    challenge: {
      task: 'Character Playground: pick a sprite and a backdrop, then code your sprite to patrol the playground and greet visitors.',
      criteria: ['I added a new sprite from the library or painted one.', 'I set a new backdrop.', 'My sprite patrols and says hello.'],
    },
    debug: {
      intro: 'Only the first block runs. Why?',
      activity: mc('Gap bug', 'Look at the picture in your head: "when green flag clicked" and "move 10 steps" are joined, but "say Hello!" is floating a little lower with a gap.', [
        q('Why does "say Hello!" not run?', ['It is not snapped to the script', 'The sprite is too big', 'Say blocks never work'], 0, 'Drag it up until it clicks into place.'),
        q('How can you tell blocks are joined?', ['They move together when you drag the top block', 'They are the same colour', 'They are far apart'], 0),
      ]),
    },
    check: quiz([
      q('Where do you build scripts?', ['Scripts Area', 'Stage', 'Backdrop pane'], 0),
      q('How do you add a new backdrop?', ['Use the Choose a Backdrop button', 'Press the green flag', 'Use the stop sign'], 0),
      q('Which way should blocks stack?', ['Top to bottom', 'Left to right', 'Any way'], 0),
    ]),
    expected: 'A desktop playground scene with your own backdrop and an animated sprite that patrols and greets.',
  },
  {
    week: 14,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (maze starter) + matching + find the error',
    explain: [
      'Games listen to the keyboard. The block "when right arrow key pressed" starts a script whenever that key is pressed.',
      'The stage is like a map. x is left and right. y is up and down. "change x by 10" moves right; "change x by -10" moves left. "change y by 10" moves up; "change y by -10" moves down.',
      'For a maze, the player moves a little bit with each key press so it can squeeze between walls.',
    ],
    vocab: {
      'Arrow Keys': 'The four keys with arrows on your keyboard.',
      Direction: 'The way a sprite is going.',
      Up: 'change y by 10',
      Down: 'change y by -10',
      Left: 'change x by -10',
      Right: 'change x by 10',
      Maze: 'A puzzle of paths and walls.',
    },
    guided: {
      intro: 'Code the 4 arrow keys.',
      steps: [
        'Open the maze starter. The player already moves right.',
        'Copy the script (right-click → duplicate) and change it to "left arrow" with "change x by -10".',
        'Make "up arrow" with "change y by 10" and "down arrow" with "change y by -10".',
        'Press the green flag, then use the arrow keys to move through the maze.',
      ],
    },
    handsOn: {
      intro: 'Match each key to the block that makes the correct move.',
      activity: match('Arrow key controls', 'Choose the right block for each key.', [
        ['right arrow', 'change x by 10'],
        ['left arrow', 'change x by -10'],
        ['up arrow', 'change y by 10'],
        ['down arrow', 'change y by -10'],
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-14-maze.sb3',
      starterNote: 'A maze backdrop and a hero sprite. Only the right arrow works so far.',
      steps: ['Add scripts for left, up and down.', 'Press the green flag to send the hero to the entrance.', 'Steer the hero to the exit star without cutting through the walls.'],
      expected: 'All four arrow keys move the hero in the right direction.',
    },
    challenge: {
      task: 'Maze Escape Adventure: steer your hero from the entrance to the exit. Then add a victory: when the hero reaches the star, play a sound and spin.',
      criteria: ['All 4 arrow keys work.', 'Each key moves the correct way.', 'The hero starts at the entrance when the green flag is clicked.'],
    },
    debug: {
      intro: 'Pressing the up arrow moves the hero sideways! Find the bug.',
      activity: bug('Sideways hero', 'Click the wrong block, then choose the fix.', ['when up arrow key pressed', 'change x by 10'], 1, ['Change it to "change y by 10"', 'Change it to "change x by -10"', 'Delete the script'], 'Up and down use y. Left and right use x.', true),
    },
    check: quiz([
      q('Which block moves a sprite up?', ['change x by 10', 'change y by 10', 'change y by -10'], 1),
      q('x is for…', ['left and right', 'up and down', 'colours'], 0),
      q('Which hat block listens for a key?', ['when space key pressed', 'move 10 steps', 'say Hello!'], 0),
    ]),
    expected: 'A maze game where the player moves in all four directions with the arrow keys.',
  },
  {
    week: 15,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (multi-costume sprite) + ordering + find the error',
    explain: [
      'Animation is a trick! When pictures change quickly, our eyes see movement. Each picture is called a frame.',
      'In Scratch, the pictures are costumes. "next costume" switches to the next picture.',
      'We need "wait 0.2 seconds" between costumes. Without wait, the costumes flash so fast it is just a blur.',
      'A "forever" loop keeps the animation going.',
    ],
    vocab: {
      Costume: 'One picture of a sprite.',
      Animation: 'Pictures changing quickly to look like movement.',
      Frame: 'One picture in an animation.',
      Cycle: 'Going round and round through the frames.',
      'Next Costume': 'The block that shows the next picture.',
    },
    guided: {
      intro: 'Dancing Star Workshop.',
      steps: [
        'Open the starter and click the Costumes tab. The dancer has 2 costumes.',
        'Back in Code, build: when green flag clicked → forever → next costume, wait 0.2 seconds.',
        'Press the green flag. The dancer dances!',
        'Try wait 1 (slow) and wait 0.05 (fast). Which looks best?',
      ],
    },
    handsOn: {
      intro: 'Put the animation script in the right order.',
      activity: order('Animation script', 'Order the blocks from top to bottom.', ['when green flag clicked', 'forever', 'next costume', 'wait 0.2 seconds']),
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-15-dancer.sb3',
      starterNote: 'A dancer sprite with 2 costumes and no code yet.',
      steps: ['Build the dancing script with next costume and wait.', 'Add "move 5 steps" and "if on edge, bounce" inside the loop to make it travel.', 'Pick a wait time that looks smooth.'],
      expected: 'The dancer switches costumes smoothly while moving across the stage.',
    },
    challenge: {
      task: 'Animated Creature Safari: choose an animal with 2 or more costumes (a bat, a dinosaur, a parrot…) and make it move smoothly.',
      criteria: ['My script uses "next costume".', 'My script has a wait block between costumes.', 'The animation keeps going with a loop.'],
    },
    debug: {
      intro: 'The dancer is a crazy blur! Which block is missing?',
      activity: fill('Blur bug', 'Fill the empty space to fix the blur.', ['when green flag clicked', 'forever', 'next costume', null], ['wait 0.2 seconds'], ['next costume', 'hide'], true),
    },
    check: quiz([
      q('What is a frame?', ['One picture in an animation', 'A loop', 'A sound'], 0),
      q('Why do we need a wait block?', ['So the costumes do not change too fast', 'To delete costumes', 'To make it louder'], 0),
      q('Which block shows the next picture?', ['next costume', 'next backdrop', 'show'], 0),
    ]),
    expected: 'An animated character that dances or walks with smooth costume changes.',
  },
  {
    week: 16,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (refactor with loops) + predict the output',
    explain: [
      'A loop repeats blocks for us. "repeat 10" repeats 10 times and then stops. "forever" never stops until you press the red stop sign.',
      'Loops make code shorter and tidier. Instead of 6 "move" blocks, use one "repeat 6" with one "move" inside.',
      'The "when green flag clicked" block always stays on top, outside the loop.',
    ],
    vocab: {
      Loop: 'Blocks that repeat.',
      Repeat: 'Do it a set number of times.',
      Forever: 'Keep doing it until stopped.',
      Infinite: 'Never ending.',
      Efficiency: 'Getting the job done with fewer blocks.',
    },
    guided: {
      intro: 'Refactoring Code Live: shrink a long messy script.',
      steps: [
        'Open the starter. The star has 6 "move 10 steps" blocks and 6 "turn 15 degrees" blocks in a long line.',
        'Drag a "repeat 6" block into the Scripts Area.',
        'Put ONE "move 10 steps" and ONE "turn 15 degrees" inside it.',
        'Attach it under "when green flag clicked" and delete the long line. Same result, far fewer blocks!',
      ],
    },
    handsOn: {
      intro: 'Predict what each loop does.',
      activity: mc('Predict the loop', 'Read the code, then choose what happens.', [
        q('How many times does the cat say "Hi"?', ['1', '3', '5'], 1, undefined, ['when green flag clicked', 'repeat 3', '    say Hi for 1 seconds', 'end']),
        q('When does this stop?', ['After 10 turns', 'Only when you press stop', 'Never starts'], 1, undefined, ['when green flag clicked', 'forever', '    turn 15 degrees', 'end']),
        q('How far does the sprite move in total?', ['10 steps', '40 steps', '4 steps'], 1, undefined, ['when green flag clicked', 'repeat 4', '    move 10 steps', 'end']),
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-16-loop-lab.sb3',
      starterNote: 'A star sprite with a very long, repetitive script for you to shrink with a loop.',
      steps: ['Replace the long script with a repeat loop.', 'Make a light show: forever → turn 15 degrees, change color effect by 25, wait 0.1 seconds.', 'Press the red stop sign to stop the forever loop.'],
      expected: 'A short looping script that makes the star spin and change colour.',
    },
    challenge: {
      task: 'Hypnotic Pattern Animation: code a shape that turns 15 degrees and changes colour inside a forever loop.',
      criteria: ['I replaced repeated blocks with a repeat loop.', 'I used a forever loop for the light show.', 'The green flag block is on top, outside the loop.'],
    },
    debug: {
      intro: 'This script is too long. Which loop does the same job?',
      activity: mc('Shrink it', 'The script has "move 10 steps" written 6 times in a row.', [q('Which loop does the same job?', ['repeat 6 → move 10 steps', 'repeat 10 → move 6 steps', 'forever → move 10 steps'], 0, 'Repeat 6 times, moving 10 steps each time, is exactly the same.')]),
    },
    check: quiz([
      q('Which loop never stops on its own?', ['repeat 10', 'forever', 'wait 1'], 1),
      q('Where does "when green flag clicked" go?', ['At the top, outside the loop', 'Inside the forever loop', 'At the bottom'], 0),
      q('Why use loops?', ['Fewer blocks and tidier code', 'To make code longer', 'Loops are slower'], 0),
    ]),
    expected: 'A looping light show made with repeat and forever loops instead of long repeated scripts.',
  },
  {
    week: 17,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (lava and gold) + true/false + find the error',
    explain: [
      'A condition is a question that is true or false. "Am I touching the lava?" is a condition.',
      'The "if … then" block only runs the blocks inside it when the condition is true.',
      'A game must keep checking, again and again. So we put the "if" block inside a "forever" loop.',
    ],
    vocab: {
      Condition: 'A question that is true or false.',
      'If-Then': 'Do something only if the condition is true.',
      Sensing: 'Light blue blocks that notice things, like touching.',
      Collision: 'When two things touch.',
      'True/False': 'The two possible answers to a condition.',
    },
    guided: {
      intro: 'Collision Detection Build: if touching lava, go back to the start.',
      steps: [
        'Open the starter. The player moves with the arrow keys.',
        'Add: when green flag clicked → go to x: -180 y: -120 → forever → if touching Lava? then …',
        'Inside the if, add: say Ouch! for 0.5 seconds, go to x: -180 y: -120.',
        'Test: steer into the lava. You go back to the start!',
      ],
    },
    handsOn: {
      intro: 'Traffic light thinking: is each statement true or false?',
      activity: tf('If this, then that', 'Decide if each statement is true or false.', [
        ['An "if" block runs its inside blocks only when the condition is true.', true],
        ['An "if" block that is not in a loop keeps checking forever.', false, 'It only checks once. Put it inside "forever".'],
        ['"touching Lava?" is a condition.', true],
        ['If the light is red, then walk.', false, 'Red means stop!'],
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-17-lava-gold.sb3',
      starterNote: 'A player with arrow-key controls, a Lava sprite and a Gold sprite. The collisions are not coded yet.',
      steps: ['Add the forever + if touching Lava? script.', 'Add a second if: if touching Gold? then say You win! for 2 seconds.', 'Test both conditions.'],
      expected: 'Touching lava sends the player back to the start; touching the gold shows "You win!".',
    },
    challenge: {
      task: 'Lava Island Survival: if your player touches the lava, it goes back to the start. If it reaches the gold, it celebrates.',
      criteria: ['My if block is inside a forever loop.', 'Touching lava resets the player.', 'Reaching the gold shows a message or plays a sound.'],
    },
    debug: {
      intro: 'The player walks through the lava and nothing happens.',
      activity: bug('Lava never checked', 'Find the problem, then choose the fix.', ['when green flag clicked', 'go to x: -180 y: -120', 'if touching Lava? then', '    go to x: -180 y: -120', 'end'], 2, ['Put the "if" block inside a "forever" loop', 'Change -180 to 180', 'Delete the "if" block'], 'Without a loop, the if checks only once, right at the start.', true),
    },
    check: quiz([
      q('Where should the "if touching" block go in a game?', ['Inside a forever loop', 'Outside, by itself', 'In the backdrop'], 0),
      q('What colour are Sensing blocks?', ['Light blue', 'Yellow', 'Purple'], 0),
      q('A condition can be…', ['true or false', 'red or blue', 'big or small'], 0),
    ]),
    expected: 'A playable scene where touching the hazard resets the player and touching the goal celebrates.',
  },
  {
    week: 18,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (coin collector, variables) + ordering',
    explain: [
      'A variable is like a labelled cup that holds a number. Our cup is called "score".',
      'At the start of each game, we set score to 0, so the old points are cleared.',
      'Each time the player collects a coin, we "change score by 1". The score shows on the stage.',
    ],
    vocab: {
      Variable: 'A named box that stores a value.',
      Score: 'The number of points you have.',
      Counter: 'A variable that counts things.',
      Value: 'What is stored inside a variable.',
      'Change By': 'Add to (or take from) a variable.',
    },
    guided: {
      intro: 'Coin Collection Script.',
      steps: [
        'Open the starter. Click Variables → Make a Variable → name it "score" (it is already made in the starter).',
        'On the Player: when green flag clicked → set score to 0.',
        'On a Coin: when green flag clicked → show → wait until touching Player? → play sound Coin → change score by 1 → hide.',
        'Do the same for the other coins (you can drag the script onto the other coin sprites to copy it).',
      ],
    },
    handsOn: {
      intro: 'Order the coin script.',
      activity: order('Coin script', 'Order the blocks from top to bottom.', ['when green flag clicked', 'show', 'wait until touching Player?', 'change score by 1', 'hide']),
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-18-coin-collector.sb3',
      starterNote: 'A player with arrow-key controls, three coins and a "score" variable.',
      steps: ['Set score to 0 on the green flag.', 'Give each coin the collect script.', 'Play: collect all 3 coins. The score should show 3.'],
      expected: 'Collecting 3 coins makes the score go from 0 to 3, and each coin disappears.',
    },
    challenge: {
      task: 'Gold Rush Collector: three coins that play a sound, add 1 point and disappear when touched.',
      criteria: ['Score starts at 0 every game.', 'Each coin adds exactly 1 point.', 'Each coin hides after it is collected.'],
    },
    debug: {
      intro: 'The score starts at 3 in the second game! Which block is missing?',
      activity: fill('Score never resets', 'Fill in the missing block for the Player.', ['when green flag clicked', null, 'go to x: 0 y: -120'], ['set score to 0'], ['change score by 1', 'hide'], true),
    },
    check: quiz([
      q('What is a variable?', ['A named box that stores a value', 'A costume', 'A key'], 0),
      q('Which block adds one point?', ['set score to 0', 'change score by 1', 'show variable'], 1),
      q('Why set score to 0 at the start?', ['To clear points from the last game', 'To win faster', 'It is not needed'], 0),
    ]),
    expected: 'A coin-collecting mini-game with a live on-screen score.',
  },
  {
    week: 19,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (own game) + checklist + playtest feedback',
    explain: [
      'A great game has a goal, rules, controls and a way to win.',
      'It should not be too easy or impossible. Test your game and ask someone else to play it. That is playtesting!',
      'A win screen tells the player they did it. When score = 5, switch to a "You Win!" backdrop.',
    ],
    vocab: {
      Arcade: 'A place full of fun games.',
      Playtest: 'Letting someone play to find problems.',
      Rules: 'What players can and cannot do.',
      Goal: 'What the player is trying to do.',
      'Game Balance': 'Making a game not too easy and not too hard.',
    },
    guided: {
      intro: 'Adding a Win Screen.',
      steps: [
        'Open your coin game (or the starter).',
        'Paint a new backdrop that says "You Win!".',
        'On the Stage: when green flag clicked → switch backdrop to Level → wait until score = 5 → switch backdrop to You Win!',
        'Add instructions with a sprite that says "Use the arrow keys to collect 5 coins!"',
      ],
    },
    handsOn: {
      intro: 'Game designer check: sort each idea into "Makes it fun" or "Makes it frustrating".',
      activity: sort('Fun or frustrating?', 'Sort each game idea.', ['Makes it fun', 'Makes it frustrating'], [
        ['A clear goal', 0],
        ['Instructions at the start', 0],
        ['A win screen', 0],
        ['Enemies so fast nobody can win', 1],
        ['Controls that do not work', 1],
        ['No way to know what to do', 1],
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-18-coin-collector.sb3',
      starterNote: 'You can start from the coin collector, or open your own game from your computer.',
      steps: ['Add a win screen when the score reaches 5.', 'Add a hazard (lava, an enemy or a falling rock).', 'Add instructions.', 'Ask someone to playtest and fix what they find.'],
      expected: 'A complete game with controls, a collectible, a hazard, a score and a win screen.',
    },
    challenge: {
      task: 'Arcade Studio Final Polish: finish your own mini-game (space dodge, underwater treasure hunt, or maze dash) with instructions.',
      criteria: ['Controls work.', 'There is at least one hazard or collectible.', 'The score works.', 'There is a win screen.', 'Instructions tell players what to do.'],
      activity: checklist('Playtest checklist', 'Ask a playtester to try your game, then tick what is true.', ['The player knew what to do.', 'The controls worked.', 'The score went up correctly.', 'The game was not too hard.', 'The win screen appeared.']),
    },
    debug: {
      intro: 'The win screen never appears. Look at the script.',
      activity: bug('No win screen', 'Find the bug, then choose the fix.', ['when green flag clicked', 'switch backdrop to Level', 'wait until score = 50', 'switch backdrop to You Win!'], 2, ['Change 50 to 5', 'Delete "switch backdrop to Level"', 'Move the wait block to the top'], 'There are only 5 coins, so the score can never reach 50.', true),
    },
    check: quiz([
      q('What is playtesting?', ['Letting someone play to find problems', 'Deleting the game', 'Drawing a backdrop'], 0),
      q('A game is so hard that even you cannot win. What should you do?', ['Make it a bit easier', 'Make it harder', 'Delete the goal'], 0),
      q('Which block can wait for a win?', ['wait until score = 5', 'move 10 steps', 'next costume'], 0),
    ]),
    expected: 'Your original playable mini-game with controls, collectibles or hazards, a score and a victory screen.',
  },
];
