import type { LessonContent } from '../../src/courses/types';
import { bug, checklist, fill, match, order, q, quiz } from '../helpers';

const SCRATCH_CHANGE =
  'GIAST approved change: the PDF uses ScratchJr on tablets for Weeks 7–12. GIAST CodeLab teaches the same learning goals with the Scratch 3.0 editor instead. ScratchJr is not needed.';

/** Logic Bloom Module 2: Digital Storytellers (Weeks 7–12). Source: Logic Bloom PDF pages 16–21. */
export const lessons: LessonContent[] = [
  {
    week: 7,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (starter project) + matching',
    approvedChange: SCRATCH_CHANGE + ' Lesson title adapted from "Meet ScratchJr" to "Meet Scratch".',
    overrides: {
      title: 'Meet Scratch',
      objectives: [
        'Find your way around Scratch: the Stage, the Sprite list, the block categories and the Green Flag.',
        'Snap blocks together, top to bottom, to make a script that runs.',
        'Make a character move forward, move back, hop, and go back home.',
      ],
    },
    explain: [
      'Scratch is a place where you code by snapping coloured blocks together, like puzzle pieces.',
      'A sprite is a character. The stage is where sprites perform. Blocks stack from top to bottom, and the computer runs them in that order.',
      'Every script needs a start block. "when green flag clicked" is a yellow Events block that starts your script when you press the green flag.',
    ],
    vocab: {
      Scratch: 'A free coding tool where you snap blocks together.',
      Sprite: 'A character or object in your project.',
      Stage: 'The area where your sprites move and perform.',
      'Motion Block': 'A blue block that moves a sprite.',
      'Green Flag': 'The button that starts your scripts.',
    },
    guided: {
      intro: 'Your first script. The starter project already has Gizmo the robot on stage.',
      steps: [
        'Click the yellow Events category. Drag "when green flag clicked" into the code area.',
        'Click the blue Motion category. Drag "move 10 steps" and snap it under the yellow block.',
        'Add two more "move 10 steps" blocks underneath. Hear the click? They are joined!',
        'Press the green flag above the stage. Gizmo moves!',
      ],
    },
    handsOn: {
      intro: 'Match each part of Scratch to what it does.',
      activity: match('Parts of Scratch', 'Pick the matching job for each part.', [
        ['Stage', 'Where sprites perform'],
        ['Sprite', 'A character in your project'],
        ['Block categories', 'Where you find blocks by colour'],
        ['Green flag', 'Starts the scripts'],
        ['Code area', 'Where you snap blocks together'],
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-07-meet-scratch.sb3',
      starterNote: 'Gizmo the robot is on a playground backdrop. Gizmo already has a "go home" script.',
      steps: [
        'Press the green flag. Gizmo goes home to the middle of the stage.',
        'Under the "go to x: 0 y: 0" block, add 4 blocks to make a dance: move 50 steps, move -50 steps, change y by 30 (a hop), change y by -30.',
        'Press the green flag again to watch your dance.',
        'Change one number, like 50 to 100, and see what happens.',
      ],
      expected: 'When you press the green flag, Gizmo goes home and then does a 4-step dance.',
    },
    challenge: {
      task: 'Character Playground: choose a sprite and a backdrop you like, then code a 4-step dance that starts with the green flag.',
      criteria: ['My script starts with "when green flag clicked".', 'My sprite does at least 4 steps.', 'My sprite goes back home at the start.'],
    },
    debug: {
      intro: 'This script never starts when the green flag is pressed. What is missing at the top?',
      activity: fill('Missing start block', 'Choose the block that belongs in the empty space.', [null, 'move 50 steps', 'change y by 30', 'change y by -30'], ['when green flag clicked'], ['move 10 steps', 'say Hello!'], true),
    },
    check: quiz([
      q('What does the green flag do?', ['Starts the scripts', 'Deletes the sprite', 'Changes the colour'], 0),
      q('Which way do Scratch blocks stack?', ['Side to side', 'Top to bottom', 'In a circle'], 1),
      q('What is a sprite?', ['A drink', 'A character in your project', 'The stage'], 1),
    ]),
    expected: 'A Scratch project where your character goes home and does a 4-step dance when you press the green flag.',
  },
  {
    week: 8,
    platform: 'scratch',
    activityLabel: 'Scratch workspace + ordering + find the error',
    approvedChange: SCRATCH_CHANGE + ' ScratchJr Grow/Shrink blocks are taught with Scratch "change size by" blocks.',
    explain: [
      'Looks blocks change how a sprite looks. They are purple.',
      'In Scratch, "change size by 10" makes a sprite grow. "change size by -10" makes it shrink. "hide" makes it vanish and "show" brings it back.',
      'The "wait 1 seconds" block (orange, Control) pauses the script so we can see each change happen.',
      'If a sprite hides, it is not broken! Add "show" and "set size to 100 %" at the start so it always comes back.',
    ],
    vocab: {
      'Looks Blocks': 'Purple blocks that change how a sprite looks.',
      Grow: 'Get bigger: "change size by 10".',
      Shrink: 'Get smaller: "change size by -10".',
      Hide: 'Make the sprite invisible.',
      Show: 'Make the sprite visible again.',
      Wait: 'Pause for a little time.',
    },
    guided: {
      intro: 'The Disappearing Magician: the wizard walks, says "Abracadabra!", shrinks and vanishes.',
      steps: [
        'Open the starter. The wizard already walks forward.',
        'Add "say Abracadabra! for 2 seconds" from Looks.',
        'Add "change size by -50", then "wait 1 seconds", then "hide".',
        'Press the green flag. Poof!',
        'Press it again… the wizard is still hidden! Add "show" and "set size to 100 %" at the very top to reset.',
      ],
    },
    handsOn: {
      intro: 'Put the magician script in order: the wizard walks, says the magic word, shrinks, waits and then vanishes.',
      activity: order('Magician script', 'Order the blocks from top to bottom.', ['when green flag clicked', 'move 50 steps', 'say Abracadabra! for 2 seconds', 'change size by -50', 'wait 1 seconds', 'hide']),
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-08-magician.sb3',
      starterNote: 'A wizard sprite with a walking script. You will add the Looks blocks.',
      steps: [
        'Add the magic: say, shrink, wait, hide.',
        'Add the reset blocks at the top: show, set size to 100 %, go to x: -150 y: 0.',
        'Run it 3 times. Does the wizard come back every time?',
      ],
      expected: 'The wizard walks, says "Abracadabra!", shrinks and disappears, and comes back each time you press the green flag.',
    },
    challenge: {
      task: "A Character's Busy Day: animate a sprite waking up (grow), walking to the park, playing hide-and-seek (hide and show) and resting.",
      criteria: ['My script uses at least one Motion block.', 'It uses at least one Looks block.', 'It uses wait blocks so I can see each action.', 'My sprite resets when the green flag is clicked.'],
    },
    debug: {
      intro: 'The wizard is invisible every time the project starts! Find the bug.',
      activity: bug('Invisible wizard', 'Click the block that causes the problem, then choose the fix.', ['when green flag clicked', 'hide', 'move 50 steps', 'say Abracadabra! for 2 seconds', 'hide'], 1, [
        'Change the first "hide" to "show"',
        'Delete "move 50 steps"',
        'Add another "hide"',
      ], 'The wizard hides at the very start, so we never see it. Start with "show" instead.', true),
    },
    check: quiz([
      q('Which block makes a sprite smaller?', ['change size by 10', 'change size by -10', 'move 10 steps'], 1),
      q('Why do we use "wait 1 seconds"?', ['To slow things down so we can see each change', 'To delete the sprite', 'To make a sound'], 0),
      q('Your sprite hid and will not come back. What should you add at the start?', ['hide', 'show', 'move 10 steps'], 1),
    ]),
    expected: 'An animation with at least one Motion, one Looks and one Wait block that resets every time you press the green flag.',
  },
  {
    week: 9,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (multi-backdrop story) + ordering',
    approvedChange: SCRATCH_CHANGE + ' ScratchJr pages are taught as Scratch backdrops ("switch backdrop to").',
    overrides: {
      objectives: [
        'Plan a story in three scenes: Beginning, Middle (the problem) and End (the solution).',
        'Use the "switch backdrop to" block in Scratch to move the story from one scene to the next.',
        'Place characters so that each scene matches its backdrop.',
      ],
    },
    explain: [
      'Good stories have a beginning, a middle with a problem, and an end with a solution.',
      'In Scratch, each scene can be a different backdrop. The block "switch backdrop to woods" changes the scene.',
      'Plan your story on paper first. Draw 3 boxes: one for each scene.',
    ],
    vocab: {
      Scene: 'One part of a story in one place.',
      Page: 'In Scratch we use backdrops instead of pages.',
      Transition: 'Moving from one scene to the next.',
      Setting: 'Where the story happens.',
      Narrative: 'The story you are telling.',
    },
    guided: {
      intro: 'The Lost Puppy Quest has three backdrops: garden, woods and home.',
      steps: [
        'Click the Stage (bottom right) and then the Backdrops tab. You will see garden, woods and home.',
        'Click the puppy sprite. Find the script that starts in the garden.',
        'Add "wait 2 seconds" and "switch backdrop to woods". The puppy is lost!',
        'Add "say Where is my home? for 2 seconds".',
        'Add "switch backdrop to home" and "say I am safe! for 2 seconds".',
      ],
    },
    handsOn: {
      intro: 'Put the story scenes in order: beginning, middle and end.',
      activity: order('Lost puppy story', 'Order the scenes from first to last.', ['The puppy plays in the garden', 'The puppy chases a butterfly into the woods', 'The puppy is lost and scared', 'A friendly owl shows the way', 'The puppy is safe at home']),
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-09-puppy-story.sb3',
      starterNote: 'Three backdrops (garden, woods, home) and a puppy sprite that starts in the garden.',
      steps: [
        'Make the story move from the garden to the woods to home using "switch backdrop to".',
        'Add speech for each scene with "say … for 2 seconds".',
        'Move the puppy with "glide 1 secs to x: … y: …" so it is in a good place in each scene.',
        'Make sure the story always starts in the garden (put "switch backdrop to garden" at the top).',
      ],
      expected: 'A 3-scene story that always starts in the garden and ends at home.',
    },
    challenge: {
      task: 'Finish your own 3-scene story: garden (beginning), spooky woods (problem), and home (solution).',
      criteria: ['My story has 3 backdrops.', 'It always starts with scene 1.', 'It has a problem in the middle and a happy ending.'],
    },
    debug: {
      intro: 'The story jumps straight to the end! Find the block in the wrong place.',
      activity: bug('Story out of order', 'Find the backdrop block in the wrong place.', ['when green flag clicked', 'switch backdrop to garden', 'switch backdrop to home', 'say Where is my home? for 2 seconds', 'switch backdrop to woods'], 2, [
        'Swap "switch backdrop to home" with "switch backdrop to woods"',
        'Delete "switch backdrop to garden"',
        'Change "garden" to "home"',
      ], 'The woods (the problem) must come before home (the solution).', true),
    },
    check: quiz([
      q('Which block changes the scene in Scratch?', ['switch backdrop to', 'move 10 steps', 'play sound'], 0),
      q('What usually happens in the middle of a story?', ['The problem', 'The end', 'Nothing'], 0),
      q('Why put "switch backdrop to garden" at the top?', ['So the story always starts at the beginning', 'To end the story', 'To make it louder'], 0),
    ]),
    expected: 'A working 3-scene digital storybook with a beginning, a problem and a solution.',
  },
  {
    week: 10,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (events) + matching + find the error',
    approvedChange: SCRATCH_CHANGE + ' ScratchJr "Start on Tap" is taught as Scratch "when this sprite clicked".',
    overrides: {
      objectives: [
        'Tell the difference between "when green flag clicked" and "when this sprite clicked" start blocks.',
        'Show cause and effect: the user does something and the program reacts.',
        'Build an interactive scene with several clickable characters that each do something different.',
      ],
      extension: 'Make the frog react when the butterfly touches it, using "wait until touching Butterfly?" followed by a jump.',
    },
    explain: [
      'An event is something that happens, like clicking a sprite or pressing a key.',
      'Yellow Events blocks are start blocks. "when this sprite clicked" runs only when you click that sprite. That is cause and effect!',
      'Each sprite can have its own scripts. Clicking one sprite does not make the others move.',
    ],
    vocab: {
      Event: 'Something that happens, like a click.',
      Tap: 'A quick touch or click.',
      Trigger: 'The thing that starts a script.',
      Reaction: 'What happens after the trigger.',
      'Cause and Effect': 'One thing makes another thing happen.',
    },
    guided: {
      intro: 'Interactive Meadow: a sun, a butterfly and a frog.',
      steps: [
        'Click the Sun sprite. It already has: when this sprite clicked → turn 15 degrees (10 times).',
        'Click the sun on the stage. It spins!',
        'Click the Butterfly. Add: when green flag clicked → repeat 10 → move 10 steps, turn 15 degrees.',
        'Click the Frog. Add: when this sprite clicked → change y by 50, wait 0.3 seconds, change y by -50.',
      ],
    },
    handsOn: {
      intro: 'Match each start block to when it runs.',
      activity: match('Start blocks', 'Choose when each script starts.', [
        ['when green flag clicked', 'When you press the green flag'],
        ['when this sprite clicked', 'When you click that character'],
        ['when space key pressed', 'When you press the space bar'],
        ['when backdrop switches to woods', 'When the scene changes to the woods'],
      ]),
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-10-meadow.sb3',
      starterNote: 'A meadow with a Sun (already spins when clicked), a Butterfly and a Frog.',
      steps: ['Give the Frog a "when this sprite clicked" jump.', 'Give the Butterfly a green-flag flutter.', 'Test: click each sprite. Only the one you click should react.'],
      expected: 'Clicking each creature makes only that creature react.',
    },
    challenge: {
      task: 'Magical Enchanted Forest: put 3 creatures in a scene, and give each one its own different reaction when it is clicked.',
      criteria: ['I have 3 creatures.', 'Each creature uses "when this sprite clicked".', 'Each reaction is different.'],
    },
    debug: {
      intro: 'The frog jumps when the green flag is pressed, but it should only jump when you click it.',
      activity: bug('Jumpy frog', 'Click the wrong block, then choose the fix.', ['when green flag clicked', 'change y by 50', 'wait 0.3 seconds', 'change y by -50'], 0, [
        'Replace it with "when this sprite clicked"',
        'Delete "wait 0.3 seconds"',
        'Change 50 to 500',
      ], 'The trigger decides when the script runs. Use "when this sprite clicked" for a click reaction.', true),
    },
    check: quiz([
      q('Which block runs when you click a sprite?', ['when green flag clicked', 'when this sprite clicked', 'move 10 steps'], 1),
      q('You click the frog. Does the sun spin?', ['Yes, everything moves', 'No, only the frog reacts', 'The stage disappears'], 1),
      q('What is a trigger?', ['The thing that starts a script', 'A colour', 'A kind of sprite'], 0),
    ]),
    expected: 'An explorable scene with at least 3 sprites that each react on their own when clicked.',
  },
  {
    week: 11,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (sound + speech) + fill in missing steps',
    approvedChange: SCRATCH_CHANGE + ' Voice recording uses the Scratch Sounds tab (optional, needs microphone permission); speech uses Scratch "say" blocks.',
    overrides: {
      misconception: 'Speaking too far from the microphone, or recording when it is noisy, so the sound is muffled.',
    },
    explain: [
      'Sprites can talk with speech bubbles. "say Hello! for 2 seconds" shows a bubble and waits.',
      'Sounds are pink blocks. "play sound Chime until done" plays the whole sound before the next block.',
      'You can record your own voice in the Sounds tab (the microphone button). This is optional. Your recording stays inside your project on this computer.',
      'Timing matters: if two "say" blocks have no seconds, the first bubble disappears too fast to read.',
    ],
    vocab: {
      'Speech Bubble': 'A bubble with words, like in a comic.',
      Dialogue: 'Characters talking to each other.',
      'Sound Effect': 'A short sound, like a pop or chime.',
      Record: 'To save your voice as a sound.',
      Volume: 'How loud a sound is.',
    },
    guided: {
      intro: 'Make a talking greeting card.',
      steps: [
        'Open the starter. Click the Card sprite.',
        'Add: when this sprite clicked → say Happy Birthday! for 2 seconds.',
        'Add "play sound Chime until done" from the pink Sound blocks.',
        'Optional: open the Sounds tab, click the microphone and record "Have a great day!". Use your new sound in the script.',
      ],
    },
    handsOn: {
      intro: 'Fill in the missing blocks of the greeting card script.',
      activity: fill('Greeting card script', 'First the card talks, then it plays the chime, then it spins. Choose a block for each empty space.', ['when this sprite clicked', null, null, 'turn 360 degrees'], ['say Happy Birthday! for 2 seconds', 'play sound Chime until done'], ['hide', 'move 500 steps'], true),
    },
    environment: {
      kind: 'scratch',
      starter: 'lb-11-talking-card.sb3',
      starterNote: 'A greeting card sprite and a friendly chime sound.',
      steps: ['Make the card talk with "say … for 2 seconds".', 'Play the Chime sound.', 'Optional: record your own voice in the Sounds tab.', 'Make sure each bubble stays long enough to read.'],
      expected: 'Clicking the card shows a speech bubble and plays a sound.',
    },
    challenge: {
      task: 'Animated Talking Greeting: make a birthday or friendship card with a speech bubble, a sound and a little animation.',
      criteria: ['My card shows a written message.', 'My card plays a sound.', 'Something moves or changes.'],
    },
    debug: {
      intro: 'Only the second message appears. The first one vanishes too fast!',
      activity: bug('Too-fast bubble', 'Find the block that needs fixing.', ['when this sprite clicked', 'say Hello!', 'say Happy Birthday! for 2 seconds'], 1, [
        'Change it to "say Hello! for 2 seconds"',
        'Delete the second say block',
        'Add "hide" at the start',
      ], '"say Hello!" with no time is replaced straight away by the next bubble. Add seconds so it stays.', true),
    },
    check: quiz([
      q('Which block shows words and waits?', ['say Hello! for 2 seconds', 'move 10 steps', 'hide'], 0),
      q('Where can you record your own voice?', ['The Sounds tab', 'The Motion category', 'The green flag'], 0),
      q('What is dialogue?', ['Characters talking to each other', 'A kind of backdrop', 'A loop'], 0),
    ]),
    expected: 'A talking greeting card with a readable speech bubble, a sound and an animation.',
  },
  {
    week: 12,
    platform: 'scratch',
    activityLabel: 'Scratch workspace (own project) + checklist + feedback',
    approvedChange: SCRATCH_CHANGE + ' Students present their Scratch story on a computer instead of a tablet.',
    overrides: {
      nextWeek: 'You have finished your first Scratch story! Next week we explore even more of the Scratch Studio.',
    },
    explain: [
      'A showcase is when you share your work. Before sharing, we polish: we test, fix small bugs and make it look great.',
      'Good feedback is kind and helpful. Try: "I loved… Next time you could try…".',
      'It is OK if something goes wrong while you present. Bugs are puzzles, not failures!',
    ],
    vocab: {
      Showcase: 'A time to show your work to others.',
      Director: 'The person who decides how the story looks.',
      Premiere: 'The very first showing.',
      'Peer Review': 'When classmates look at your work and give ideas.',
      Feedback: 'Kind and helpful comments.',
    },
    guided: {
      intro: 'Polishing Workshop: get your story ready for its premiere.',
      steps: [
        'Open your story. If you downloaded it last week, use "Open a project from your computer".',
        'Press the green flag. Does the story always start at scene 1?',
        'Check every sprite: do they all show and start in the right place?',
        'Play every sound. Is the volume OK?',
      ],
    },
    handsOn: {
      intro: 'Use this checklist while you polish your story.',
      activity: checklist('Story polish checklist', 'Tick each item when you have checked it in your project.', [
        'The story starts at scene 1 every time.',
        'Every sprite shows and starts in the right place.',
        'Each speech bubble stays long enough to read.',
        'Sounds play and are not too loud.',
        'At least one sprite reacts when clicked.',
        'I saved a copy with the Download button.',
      ]),
    },
    environment: {
      kind: 'scratch',
      steps: ['Open your story from your computer, or keep working on the saved project here.', 'Fix anything from your checklist.', 'Download your finished story as a .sb3 file.'],
      expected: 'A finished story with 2 or more scenes, a click interaction and sound.',
    },
    challenge: {
      task: 'Festival Screening: show your story to a friend or family member. Then watch theirs and give a Star Badge with kind feedback.',
      criteria: ['My story has 2 or more scenes.', 'It has user interaction (clicking).', 'It has sound or voice.', 'I can explain how one of my scripts works.'],
      activity: {
        type: 'feedback',
        title: 'Star Badge feedback',
        prompt: 'Write kind feedback for a story you watched. Use "I loved…" and "Next time try…".',
        sampleFeedback: ['I loved how the owl helped the puppy.', 'Next time try making the bubbles stay a bit longer.'],
      },
    },
    debug: {
      intro: 'The hero is missing when the story starts again. Which block fixes it?',
      activity: fill('Reset the hero', 'Choose the missing reset block.', ['when green flag clicked', 'switch backdrop to garden', null, 'go to x: -150 y: 0'], ['show'], ['hide', 'stop all'], true),
    },
    check: quiz([
      q('Which is kind and helpful feedback?', ['"That is bad."', '"I loved your owl! Next time try adding a sound."', '"Mine is better."'], 1),
      q('A bug appears while you present. What should you do?', ['Cry and stop', 'Stay calm, it is a puzzle to fix later', 'Blame a friend'], 1),
      q('How do you keep a copy of your story safe?', ['Download it as a .sb3 file', 'Close the browser', 'Delete it'], 0),
    ]),
    expected: 'Your finished interactive animated story, shown to an audience, plus kind feedback for someone else.',
  },
];

