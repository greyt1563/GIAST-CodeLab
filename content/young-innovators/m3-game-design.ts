import type { LessonContent } from '../../src/courses/types';
import { bug, checklist, match, mc, order, q, quiz, sort, tf } from '../helpers';

/** Young Innovators Module 3: Game Design & Interactive Systems (Weeks 17–25). Source: Young Innovators PDF pages 32–40. */
export const lessons: LessonContent[] = [
  {
    week: 17,
    platform: 'scratch',
    activityLabel: 'Matching (core mechanics) + game design document planner + Scratch inspection',
    adaptation: 'Video clips of commercial games are replaced by text descriptions and an original starter game to inspect.',
    explain: [
      'Every game is built from four pillars: Goals (what you try to do), Rules (what is allowed), Feedback (sounds, points and effects that tell you how you are doing) and Player Agency (the choices you control).',
      'The core gameplay loop is Action → Outcome → Reward, repeated. Jump → land on a platform → collect a coin.',
      'A core mechanic is the main verb of a game: jump, dodge, collect, align, build or shoot.',
      'A Game Design Document (GDD) writes all of this down before you code.',
    ],
    vocab: {
      'Gameplay Loop': 'The action–outcome–reward cycle players repeat.',
      'Player Agency': 'The meaningful choices a player controls.',
      'Core Mechanic': 'The main action of a game, a verb.',
      Feedback: 'Signals that tell the player what happened.',
      'Game Design Document (GDD)': 'A plan describing the whole game.',
    },
    guided: {
      intro: 'Break down a maze-chase game.',
      steps: ['Goal: eat all the dots.', 'Rules: walls block you; chasers end your turn if they catch you.', 'Feedback: a chime for each dot; chasers flash when you get a power pellet.', 'Agency: you choose which of 4 directions to move.', 'Core loop: move → eat dot → hear chime and score.'],
    },
    handsOn: {
      intro: 'Core Mechanic Matrix: match each game description to its central verb.',
      activity: match('Core mechanics', 'Match each game to its main verb.', [
        ['Hop between moving platforms to reach the top', 'Jump'],
        ['Avoid falling rocks for as long as possible', 'Dodge'],
        ['Gather all the shells on the beach', 'Collect'],
        ['Line up 3 sweets of the same colour', 'Align'],
        ['Place blocks to make a bridge', 'Build'],
        ['Fire bubbles at floating targets', 'Shoot'],
      ], 'Game', 'Core verb'),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-17-star-catcher.sb3',
      starterNote: 'A small original "Star Catcher" game to inspect: find its goal, rules, feedback and agency in the code.',
      steps: ['Play the game for one minute.', 'Find the script that gives feedback (sound and score).', 'Find the rule that ends the game.', 'Write its core loop in your GDD.'],
      expected: 'You can point to the code for each of the four pillars in the starter game.',
    },
    challenge: {
      task: 'Complete a 1-page Game Concept Document for your own original game.',
      criteria: ['Genre and core mechanic are clear.', 'Win and loss conditions are measurable.', 'Rules are unambiguous.', 'There is a visual theme.'],
      activity: {
        type: 'planner',
        title: 'Game Design Document',
        prompt: 'Fill in your GDD. Saved only in this browser.',
        fields: [
          { label: 'Game title', hint: 'e.g. Comet Courier' },
          { label: 'Genre', hint: 'e.g. endless runner, maze, platformer' },
          { label: 'Core mechanic (verb)', hint: 'e.g. dodge' },
          { label: 'Player objective', hint: 'e.g. deliver 10 parcels' },
          { label: 'Win condition', hint: 'e.g. score reaches 100' },
          { label: 'Loss condition', hint: 'e.g. lives reach 0' },
          { label: 'Rules', hint: 'List the rules', long: true },
          { label: 'Visual theme', hint: 'e.g. neon space' },
          { label: 'Secondary mechanic (extension)', hint: 'e.g. a 3-second shield' },
        ],
      },
    },
    debug: {
      intro: 'Why does this game idea fail the Fun Test?',
      activity: mc('Fun test', 'Read each idea and spot the problem.', [
        q('"Collect 1000 stars in 10 seconds."', ['The goal is impossible', 'There is no feedback', 'The rules are unclear'], 0),
        q('"Touch things. Sometimes you lose. We will not say which."', ['The rules are ambiguous', 'It is too easy', 'There is too much feedback'], 0),
        q('"When you collect a coin, nothing happens on screen."', ['Feedback is missing', 'The goal is impossible', 'Too much agency'], 0),
      ]),
    },
    check: quiz([
      q('What is player agency?', ['The meaningful choices a player controls', 'The game’s colour', 'The loading screen'], 0),
      q('Which is a core gameplay loop?', ['Jump → land → collect coin', 'Open menu → close menu', 'Buy computer → switch on'], 0),
      q('What is a GDD?', ['A plan describing the whole game', 'A type of sprite', 'A sound effect'], 0),
    ]),
    expected: 'A Game Design Document with genre, mechanic, objective, win/loss states and theme.',
  },
  {
    week: 18,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (inertia movement) + predict + find the error',
    explain: [
      'Velocity is speed in a direction. Instead of moving the sprite directly, store speed in a variable (speed x) and move by it every frame.',
      'Acceleration: pressing a key changes speed a little each frame. Friction: multiply speed by 0.9 every frame so the sprite slides to a stop.',
      'Clamping keeps a value inside limits: if x position > 230 then set x to 230. Also cap the maximum speed.',
      'Multi-room maps: when the player walks off the right edge, switch to the next backdrop and set x to the left edge.',
    ],
    vocab: {
      Velocity: 'Speed in a direction.',
      Friction: 'What slows things down.',
      Acceleration: 'Speeding up.',
      Boundary: 'An edge that should not be crossed.',
      Clamping: 'Keeping a value between a minimum and maximum.',
    },
    guided: {
      intro: 'Programming inertia.',
      steps: ['Make a variable "speed x".', 'forever → if right arrow pressed then change speed x by 1; if left arrow pressed then change speed x by −1.', 'set speed x to (speed x × 0.9) → change x by speed x.', 'Clamp: if x position > 230 then set x to 230 and set speed x to 0.'],
    },
    handsOn: {
      intro: 'Predict the movement physics.',
      activity: mc('Physics predictions', 'Use the rules: speed x = speed x × 0.9 each frame.', [
        q('Speed x is 10 and no key is pressed. What is it after one frame?', ['10', '9', '0'], 1),
        q('With friction 0.99 instead of 0.9, the surface feels…', ['Slippery like ice', 'Sticky like mud', 'The same'], 0),
        q('Why clamp the x position?', ['So the player cannot leave the screen', 'To make it faster', 'To change costume'], 0),
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-18-inertia-rooms.sb3',
      starterNote: 'A player with simple movement and two room backdrops. No inertia or room transitions yet.',
      steps: ['Add speed x and speed y variables with acceleration and friction.', 'Clamp the player inside the walls and cap the maximum speed at 8.', 'Walking off the right edge switches to Room 2 and moves the player to the left edge.'],
      expected: 'Smooth momentum movement, no escaping the screen, and working room transitions.',
    },
    challenge: {
      task: 'Construct an explorable multi-room world map with inertia movement and smooth room transitions.',
      criteria: ['Movement has momentum and friction.', 'The player cannot leave the play area.', 'Doorways switch rooms and reset coordinates.'],
    },
    debug: {
      intro: 'Wall tunnelling: at high speed the player passes straight through a thin wall.',
      activity: bug('Wall tunnelling', 'Find the line that allows tunnelling.', ['change speed x by 3', 'change x by speed x', 'if touching Wall? then change x by (0 − speed x)'], 0, ['Cap speed x at a maximum (e.g. 8) so each step is smaller than the wall’s thickness', 'Make the wall invisible', 'Remove the wall check'], 'Speed grows without a limit, so one step can jump over the whole wall.', true),
    },
    check: quiz([
      q('What does friction do?', ['Slows movement down', 'Speeds it up', 'Changes colour'], 0),
      q('Clamping means…', ['keeping a value within limits', 'deleting a sprite', 'making a clone'], 0),
      q('Which number makes ice physics?', ['friction 0.99', 'friction 0.5', 'friction 0'], 0),
    ]),
    expected: 'An explorable multi-room world map with an inertia movement controller.',
  },
  {
    week: 19,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (collisions, checkpoints) + ordering + find the error',
    explain: [
      'Collision detection checks if two things touch. Fancy costumes with hair and capes make collisions unfair, so games use a simple invisible box called a hitbox.',
      'Patrolling enemies move back and forth between two points: if x > right marker, turn around; if x < left marker, turn around.',
      'A checkpoint saves a safe position (checkpoint x, checkpoint y). When the player is hit, it respawns there instead of at the very start.',
      'Place checkpoints in safe zones, away from hazards.',
    ],
    vocab: {
      Collision: 'When two objects touch.',
      Hitbox: 'A simple shape used for collision checks.',
      Hazard: 'Something that hurts the player.',
      Checkpoint: 'A saved safe position.',
      'Patrol Route': 'The path an enemy repeats.',
    },
    guided: {
      intro: 'Hitbox costume and patrol drone.',
      steps: ['Give the player a second costume: a plain square hitbox the same size as the body.', 'In the collision check: switch to hitbox costume → check touching Hazard → switch back to the normal costume.', 'Drone: forever → move 3 steps → if x position > 150 or x position < −150 then turn 180 degrees.'],
    },
    handsOn: {
      intro: 'Order the checkpoint respawn logic.',
      activity: order('Checkpoint respawn', 'Order the blocks.', ['if touching Flag? then set checkpoint x to x position, set checkpoint y to y position', 'if touching Hazard? then change lives by −1', 'play sound Ouch', 'go to x: checkpoint x y: checkpoint y']),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-19-hazard-gauntlet.sb3',
      starterNote: 'A gauntlet level with a player, spikes, a drone and two checkpoint flags. The drone does not patrol yet.',
      steps: ['Make the drone patrol between two points.', 'Add checkpoint saving when touching a flag.', 'Respawn at the last checkpoint after touching a hazard.', 'Extension: a tracking enemy that points towards the player.'],
      expected: 'A hazard gauntlet with a patrolling drone and working checkpoints.',
    },
    challenge: {
      task: 'Build an obstacle course with at least 2 moving hazard types, colour-coded danger zones and 2 working checkpoints.',
      criteria: ['Two kinds of moving hazards.', 'Damage only happens on real contact.', 'Respawn works at the last checkpoint.'],
    },
    debug: {
      intro: 'Respawn loop: the player dies again and again forever.',
      activity: mc('Death loop', 'The checkpoint flag is placed so that the player’s hitbox overlaps the spikes when it respawns.', [q('What is the fix?', ['Move the checkpoint to a safe spot away from hazards', 'Give the player more lives', 'Make the spikes bigger'], 0), q('Which extra safety idea helps?', ['A short invincibility time after respawning', 'Removing all checkpoints', 'Making the drone faster'], 0)]),
    },
    check: quiz([
      q('Why use a hitbox?', ['Fair, consistent collision checks', 'To look prettier', 'To add sound'], 0),
      q('Where should a checkpoint be?', ['In a safe zone', 'On top of spikes', 'Off the stage'], 0),
      q('A patrol enemy turns around when…', ['it passes a boundary marker', 'the player scores', 'the music stops'], 0),
    ]),
    expected: 'A hazard gauntlet level with hitbox sensing and checkpoint respawn.',
  },
  {
    week: 20,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (economy and shop) + true/false + find the error',
    explain: [
      'A game economy has things to earn (currency, collectibles) and things to spend on (upgrades, skins).',
      'Different rewards have different values: bronze 1, silver 5, gold 10. Rarer items are worth more.',
      'A transaction must check the balance first: if coins ≥ 10 then buy, otherwise say "Need more coins!". Never let the balance go negative.',
    ],
    vocab: {
      Economy: 'The system of earning and spending in a game.',
      Currency: 'What you spend, like coins.',
      Collectible: 'An item you can pick up.',
      Transaction: 'Buying or selling.',
      Upgrade: 'An improvement you can buy.',
    },
    guided: {
      intro: 'A shop button.',
      steps: ['Variables: coins, speed.', 'Buy Speed Boost button: when this sprite clicked → if coins > 9 then change coins by −10, change speed by 2, play sound Cash; else say Need 10 coins! for 2 seconds.', 'Test with 5 coins and with 15 coins.'],
    },
    handsOn: {
      intro: 'Is each transaction allowed? Coins = 12.',
      activity: tf('Shop rules', 'Coins = 12. The rule is: you can buy only if coins ≥ price.', [
        ['Buy a Speed Boost for 10 coins.', true],
        ['Buy a Golden Skin for 25 coins.', false, '12 is less than 25.'],
        ['Buy a Shield for 12 coins.', true, '12 ≥ 12 is true.'],
        ['After buying the 10-coin boost, you can still buy a 5-coin potion.', false, '12 − 10 = 2, which is less than 5.'],
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-20-shop.sb3',
      starterNote: 'A shop scene with bronze, silver and gold coins, a "coins" variable and a Buy button with a bug.',
      steps: ['Make each coin type add its value (1, 5, 10) and vanish.', 'Fix the Buy button so it checks the balance first.', 'Add a second shop item.', 'Extension: holding 50+ coins gives a 10% speed bonus.'],
      expected: 'Coins add the right values and the shop refuses purchases you cannot afford.',
    },
    challenge: {
      task: 'Build a game economy level with collectible pickups and a working store where players spend currency on perks.',
      criteria: ['At least 2 kinds of collectibles with different values.', 'At least 2 shop items.', 'The balance can never go below 0.'],
    },
    debug: {
      intro: 'Exploit: players can buy a boost with 0 coins and end up with −10.',
      activity: bug('Negative debt', 'Find the missing check.', ['when this sprite clicked', 'change coins by −10', 'change speed by 2'], 1, ['Wrap the purchase in "if coins > 9 then … else say Need more coins!"', 'Change −10 to 10', 'Delete "change speed by 2"'], 'The purchase never checks whether the player can afford it.', true),
    },
    check: quiz([
      q('What should a shop check before a purchase?', ['That coins ≥ price', 'The colour of the coin', 'Nothing'], 0),
      q('Which reward should be worth most?', ['The rarest one', 'The most common one', 'They should all be the same'], 0),
      q('What is a transaction?', ['Buying or spending', 'A collision', 'A backdrop'], 0),
    ]),
    expected: 'An interactive economy engine with currency collection and an in-game shop.',
  },
  {
    week: 21,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (timer, lives, difficulty) + predict + find the error',
    explain: [
      'A countdown timer uses a variable: set time to 60, then repeat until time = 0: wait 1 second, change time by −1. Then broadcast Time Up.',
      'Dynamic difficulty: the game gets harder as you get better, for example enemy speed = 2 + (score ÷ 10).',
      'Good difficulty keeps players in "flow": not bored, not frustrated.',
      'Every game needs clear endings: a Game Over screen when lives run out and a Victory screen when you win.',
    ],
    vocab: {
      Countdown: 'Counting down to zero.',
      Timer: 'Something that measures time.',
      Difficulty: 'How hard a game is.',
      Scaling: 'Changing gradually as the game goes on.',
      'Flow State': 'Being happily focused, not bored or stressed.',
      'Game Over': 'The end when you lose.',
    },
    guided: {
      intro: 'A countdown timer loop.',
      steps: ['Stage: when flag clicked → set time to 60.', 'repeat until time = 0 → wait 1 seconds → change time by −1.', 'broadcast Time Up.', 'Enemy: forever → move (2 + round(score / 10)) steps.'],
    },
    handsOn: {
      intro: 'Predict the difficulty scaling.',
      activity: mc('Difficulty maths', 'Enemy speed = 2 + (score ÷ 10), rounded down.', [
        q('Score = 0. Speed?', ['0', '2', '10'], 1),
        q('Score = 35. Speed?', ['3', '5', '37'], 1),
        q('Time = 60, wait 1 second and change by −1 each loop. How long until Time Up?', ['6 seconds', '60 seconds', '1 second'], 1),
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-21-time-attack.sb3',
      starterNote: 'A survival game with a player, enemies and variables for time, lives and score. The timer runs twice as fast (bug).',
      steps: ['Fix the double-speed timer.', 'Make enemies speed up every 10 points.', 'Show Game Over when lives = 0 and Victory when time runs out.', 'Extension: +5 second bonus pickups in dangerous places.'],
      expected: 'A 60-second time-attack game with 3 lives, rising difficulty and correct end screens.',
    },
    challenge: {
      task: 'Build a survival time-attack game: a 60-second clock, 3 lives and enemies that get faster.',
      criteria: ['The timer counts real seconds.', 'Difficulty visibly increases.', 'Game Over and Victory both work.'],
    },
    debug: {
      intro: 'The clock ticks down twice as fast.',
      activity: bug('Double timer', 'Two scripts both run the countdown. Find the duplicate.', ['Stage: when green flag clicked → countdown loop', 'Player: when green flag clicked → set lives to 3', 'Timer sprite: when green flag clicked → countdown loop', 'Enemy: when green flag clicked → move forever'], 2, ['Remove the second countdown loop so only one script changes time', 'Remove the lives script', 'Make the enemy slower'], 'Two loops each take 1 off every second, so time falls by 2 per second.'),
    },
    check: quiz([
      q('Which block ends a countdown loop?', ['repeat until time = 0', 'forever', 'repeat 10'], 0),
      q('What is dynamic difficulty?', ['The game gets harder as you improve', 'The game never changes', 'Random colours'], 0),
      q('Flow state means…', ['focused and having fun', 'bored', 'very frustrated'], 0),
    ]),
    expected: 'A time-attack survival game with dynamic difficulty scaling.',
  },
  {
    week: 22,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (weighted randomness) + probability + find the error',
    explain: [
      '"pick random 1 to 10" gives a different number each time. That makes games replayable.',
      'Weighted probability: roll a number from 1 to 10. If roll ≤ 7 spawn a coin (70%), else spawn a diamond (30%).',
      'Randomness should be fair. Never spawn an obstacle right on top of the player at the start.',
      'Procedural generation builds levels from rules and random choices instead of designing every part by hand.',
    ],
    vocab: {
      Random: 'Chosen by chance.',
      Probability: 'How likely something is.',
      Replayability: 'Fun to play again and again.',
      Procedural: 'Made by rules and code, not by hand.',
      Distribution: 'How often each outcome happens.',
    },
    guided: {
      intro: 'Weighted loot.',
      steps: ['set roll to (pick random 1 to 10).', 'if roll < 8 then switch costume to Coin else switch costume to Diamond.', 'Run it 20 times with a tally: about 14 coins and 6 diamonds.'],
    },
    handsOn: {
      intro: 'Probability check for the Mystery Loot Box.',
      activity: mc('Loot probability', 'roll = pick random 1 to 10.', [
        q('"if roll ≤ 7 then Coin else Diamond". Chance of a Diamond?', ['7 in 10', '3 in 10', '1 in 10'], 1),
        q('Which rule gives a 10% Legendary item?', ['if roll = 10', 'if roll > 5', 'if roll < 10'], 0),
        q('Why is some randomness good for games?', ['Every game feels different', 'It makes games impossible', 'It removes the goal'], 0),
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-22-random-spawner.sb3',
      starterNote: 'An endless falling-object game: a player and a spawner that always drops rocks at the same x.',
      steps: ['Spawn rocks at random x positions with random speeds.', 'Add weighted loot: 70% coin, 30% diamond.', 'Make sure nothing spawns within 60 steps of the player at the start.'],
      expected: 'An endless game that plays differently every time while staying fair.',
    },
    challenge: {
      task: 'Build an endless falling-object or road-crossing game with random spawn positions and speeds.',
      criteria: ['Obstacles spawn at random x positions.', 'Speeds vary.', 'Spawning is fair (never on top of the player at the start).'],
    },
    debug: {
      intro: 'Sometimes the game is over in the first second!',
      activity: bug('Unfair spawn', 'Find why obstacles hit the player immediately.', ['Player: go to x: 0 y: −150', 'Obstacle clone: go to x: (pick random −240 to 240) y: (pick random −180 to 180)', 'Obstacle clone: repeat until y < −170: change y by −4'], 1, ['Spawn at the top only: y = 180, so obstacles fall from above', 'Make the player bigger', 'Remove the repeat'], 'A random y can place the obstacle right where the player stands.', true),
    },
    check: quiz([
      q('pick random 1 to 4. Chance of getting 4?', ['1 in 4', '4 in 4', '1 in 10'], 0),
      q('What is procedural generation?', ['Making content with rules and randomness', 'Drawing every level by hand', 'Deleting levels'], 0),
      q('What makes randomness fair?', ['Safe boundaries, like not spawning on the player', 'More chaos', 'No rules'], 0),
    ]),
    expected: 'An endless replayable arcade game with weighted procedural spawning.',
  },
  {
    week: 23,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (UI states) + categorisation + find the error',
    adaptation: 'Canva UI mock-ups are replaced by planning the interface directly in Scratch.',
    explain: [
      'The User Interface (UI) is what the player sees and clicks. The User Experience (UX) is how it feels to use.',
      'A HUD (heads-up display) shows score, lives and timers during play without blocking the action.',
      'Use a "game state" variable: 0 = Title, 1 = Playing, 2 = Game Over. Each UI sprite shows or hides depending on the state.',
      'Affordance: a button should look clickable: big, high-contrast, and it reacts when you hover.',
    ],
    vocab: {
      'User Interface (UI)': 'Buttons, text and displays the player uses.',
      'User Experience (UX)': 'How easy and pleasant something is to use.',
      HUD: 'Information shown on screen during play.',
      'Title Screen': 'The first screen of a game.',
      Affordance: 'A design clue that shows how to use something.',
    },
    guided: {
      intro: 'Game states with a variable.',
      steps: ['Variable "state". Green flag → set state to 0 → broadcast Show Title.', 'Start button: when this sprite clicked → set state to 1 → broadcast Game Launch → hide.', 'Gameplay sprites: when I receive Game Launch → show.', 'Hover effect: forever → if touching mouse-pointer? then set size to 110% else set size to 100%.'],
    },
    handsOn: {
      intro: 'Which screen does each UI element belong on?',
      activity: sort('UI screens', 'Sort each element.', ['Title screen', 'HUD during play', 'Game Over screen'], [
        ['Start button', 0], ['Game logo', 0], ['How to play button', 0],
        ['Score counter', 1], ['Lives hearts', 1], ['Timer', 1],
        ['Final score', 2], ['Restart button', 2],
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-23-ui-states.sb3',
      starterNote: 'A simple game with Start and Restart button sprites and a "state" variable, but no state logic yet.',
      steps: ['Show the title screen at state 0.', 'Start button launches the game (state 1) with a click sound and hover effect.', 'Show the Game Over screen and Restart button at state 2.', 'Make sure title buttons hide during play.'],
      expected: 'The game moves cleanly between Title, Playing and Game Over screens with a working HUD.',
    },
    challenge: {
      task: 'Give your game a full UI suite: an animated title screen, a how-to-play overlay, a live HUD and a restart button.',
      criteria: ['All screens appear at the right time.', 'Buttons look and feel clickable.', 'No UI pieces are left over during play.'],
    },
    debug: {
      intro: 'The title button stays on screen during the game.',
      activity: bug('Orphaned UI', 'Find the missing step in the Start button script.', ['when this sprite clicked', 'play sound Click', 'set state to 1', 'broadcast Game Launch'], 3, ['Add "hide" after the broadcast (and hide when receiving Game Launch)', 'Delete the click sound', 'Set state to 0'], 'Nothing tells the button to hide once the game starts.', true),
    },
    check: quiz([
      q('What is a HUD?', ['Information shown during play', 'A title screen', 'A sound'], 0),
      q('Why use a "state" variable?', ['To control which screen is showing', 'To store the score', 'To pick random numbers'], 0),
      q('Which shows good affordance?', ['A big button that grows when you hover', 'Tiny grey text', 'An invisible button'], 0),
    ]),
    expected: 'A complete game UI suite and state navigation system.',
  },
  {
    week: 24,
    platform: 'scratch',
    activityLabel: 'Playtest observation log + Scratch workspace + prioritisation',
    explain: [
      'Playtesting means watching real players use your game. In blind testing you do not help or explain; you just watch and take notes.',
      'Record facts: how long it took to find the goal, where players got stuck, what made them smile or frown, and any bugs.',
      'Triage means sorting problems by importance. Fix the most common, most serious problem first.',
      'Iteration means improving in cycles: test, fix, test again.',
    ],
    vocab: {
      Playtest: 'Watching people play to learn what to improve.',
      Observation: 'Noticing and recording what happens.',
      'Blind Testing': 'Testing without helping or explaining.',
      Feedback: 'Information about what worked and what did not.',
      Iteration: 'Improving in repeated cycles.',
      Triage: 'Deciding which problems to fix first.',
    },
    guided: {
      intro: 'Logging playtest data.',
      steps: ['Start a stopwatch when the tester presses the green flag.', 'Note the time when they find the goal.', 'Write what they say and their facial reactions.', 'List every bug they hit. Do not explain the game to them!'],
    },
    handsOn: {
      intro: 'Triage the playtest notes: what should be fixed first?',
      activity: sort('Playtest triage', 'Sort each finding.', ['Fix now (top priority)', 'Fix later'], [
        ['4 out of 5 testers could not jump onto the first platform', 0],
        ['The game crashed for 2 testers', 0],
        ['Testers did not know which key jumps', 0],
        ['One tester wanted a pink hat', 1],
        ['One tester said the music could be different', 1],
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'yi-24-platform-test.sb3',
      starterNote: 'A small platformer with a jump that is too low and a harsh hitbox, ready to be playtested and fixed.',
      steps: ['Playtest the starter yourself or with someone else.', 'Fix the #1 issue (the jump height).', 'Fix the #2 issue (the harsh hitbox).', 'Save it as Version 1.5.'],
      expected: 'Version 1.5 with the top two playtest issues fixed.',
    },
    challenge: {
      task: 'Analyse playtest feedback, pick the top 2 usability fixes and implement them.',
      criteria: ['At least 3 written observations.', 'The 2 fixes chosen come from the evidence.', 'The fixes are implemented and retested.'],
      activity: { type: 'planner', title: 'Playtest evaluation report', prompt: 'Record what you observed.', fields: [{ label: 'Tester 1 observations', hint: 'time to goal, where they got stuck, reactions', long: true }, { label: 'Tester 2 observations', hint: '', long: true }, { label: 'Top 2 fixes', hint: 'Based on the evidence', long: true }, { label: 'A/B test idea (extension)', hint: 'e.g. floaty jump vs snappy jump' }] },
    },
    debug: {
      intro: 'What makes a good playtest?',
      activity: tf('Playtest rules', 'True or false?', [
        ['In blind testing, you explain the controls while they play.', false, 'Stay silent and observe.'],
        ['Writing down where players get stuck is useful data.', true],
        ['Fix the most common problem first.', true],
        ['One person’s opinion should change everything.', false, 'Look for patterns across testers.'],
      ]),
    },
    check: quiz([
      q('What is triage?', ['Deciding which problems to fix first', 'A kind of triangle', 'A bug'], 0),
      q('During blind testing you should…', ['observe silently', 'give hints', 'take over the controls'], 0),
      q('Iteration means…', ['test, improve, test again', 'start over every time', 'never change anything'], 0),
    ]),
    expected: 'A playtest evaluation report and a revised game Version 1.5.',
  },
  {
    week: 25,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (game jam release) + smoke-test checklist + feedback',
    adaptation: 'The Canva Kids trailer/poster extension is replaced with a poster planned in the browser or on paper.',
    overrides: { extension: 'Design a game instruction poster (on paper or as a Scratch title screen) that explains your controls and goal.' },
    explain: [
      'A game jam is a short, intense sprint to make and release a complete game.',
      'Use everything from Module 3: movement, collisions, variables, loops, UI states and balanced difficulty.',
      'Before release, run a smoke test: does it start, can you win, can you lose, do the controls work?',
    ],
    vocab: {
      'Game Jam': 'A short event to make a game quickly.',
      Sprint: 'A short, focused burst of work.',
      Milestone: 'An important checkpoint.',
      Release: 'Sharing a finished version.',
      'Indie Developer': 'Someone who makes games independently.',
    },
    guided: {
      intro: 'The sprint schedule.',
      steps: ['40 minutes: build and polish.', '10 minutes: smoke test (green flag, win screen, loss screen, controls).', '40 minutes: arcade gallery play and feedback.', '20 minutes: celebration.'],
    },
    handsOn: {
      intro: 'Smoke test checklist: tick each check before release.',
      activity: checklist('Smoke test', 'Tick each check.', ['The green flag starts a fresh game.', 'The win screen can be reached.', 'The loss screen can be reached.', 'All controls work.', 'The HUD shows score/lives/time.', 'Difficulty feels fair.']),
    },
    environment: {
      kind: 'scratch',
      steps: ['Open your game (from your computer or saved here).', 'Polish UI, sounds and balance.', 'Run the smoke test.', 'Download your released version.'],
      expected: 'Your released arcade game, passing every smoke test.',
    },
    challenge: {
      task: 'Finalize and release your original arcade game with smooth UI, sounds, balanced gameplay and working win/loss screens.',
      criteria: ['Mechanics and controls (30%).', 'Economy and states (25%).', 'UI and art (25%).', 'Balance and polish (20%).'],
      activity: { type: 'feedback', title: 'Arcade gallery feedback', prompt: 'Record feedback you gave or received in the gallery.', sampleFeedback: ['The shop idea is clever!', 'The timer could be a bit longer.'] },
    },
    debug: {
      intro: 'Smoke test failure: which issue blocks the release?',
      activity: mc('Release blocker', 'Choose the most serious smoke-test failure.', [q('Which one must be fixed before release?', ['The green flag does not reset lives', 'The title font could be fancier', 'You want one more hat'], 0)]),
    },
    check: quiz([
      q('What is a smoke test?', ['A quick check that the main things work', 'A fire drill', 'A sound effect'], 0),
      q('Game jam games should be…', ['complete and playable', 'huge and unfinished', 'only planned'], 0),
      q('What is an indie developer?', ['Someone who makes games independently', 'A type of loop', 'A Scratch block'], 0),
    ]),
    expected: 'A released Game Jam arcade title.',
  },
];
