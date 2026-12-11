import type { LessonContent } from '../../src/courses/types';
import { bug, checklist, match, mc, order, q, quiz, sort, tf } from '../helpers';

const CAPSTONE_NOTE = 'Physical notebooks, sticky-note boards and family events are supported with in-browser planning tools saved only in this browser.';

/** Logic Bloom Module 6: Young Creators Showcase (Weeks 32–39). Source: Logic Bloom PDF pages 45–52. */
export const lessons: LessonContent[] = [
  {
    week: 32,
    platform: 'capstone-scratch',
    activityLabel: 'Project planner (inventor’s notebook) + categorisation',
    adaptation: CAPSTONE_NOTE,
    explain: [
      'A capstone is your big final project. You choose what to make!',
      'There are 4 tracks: an Interactive Story, an Arcade Game, a Digital Art Experience, or an Educational Quiz.',
      'Choose a project you can finish in a few weeks. "50 levels in 3D" is too big. "A cat that catches 5 stars" is just right.',
    ],
    vocab: {
      Capstone: 'Your big final project.',
      Ideation: 'Coming up with ideas.',
      Brainstorm: 'Thinking of lots of ideas quickly.',
      Sketch: 'A quick drawing.',
      Scope: 'How big your project is.',
    },
    guided: {
      intro: 'Project Track Overview: pick your track.',
      steps: ['Story: characters, scenes and speech (Weeks 7–12).', 'Game: controls, score and a win screen (Weeks 13–19).', 'Art: pen, stamps and music (Weeks 20–22).', 'Quiz: questions, answers and feedback (Week 24).'],
    },
    handsOn: {
      intro: 'Is each idea the right size for a few weeks?',
      activity: sort('Right-sized ideas', 'Sort each idea.', ['Just right', 'Too big for now'], [
        ['A cat that catches 5 falling stars', 0],
        ['A 3-scene story about a lost puppy', 0],
        ['A 3-question space quiz', 0],
        ['50 levels of a 3D world', 1],
        ['A game with 100 characters and online players', 1],
      ]),
    },
    challenge: {
      task: 'Inventor’s Notebook Entry 1: write your project title, describe your main hero, and write 2 sentences about what the player will do.',
      criteria: ['I chose a track.', 'My project has a title.', 'I described my hero.', 'I wrote what the player will do.'],
      activity: {
        type: 'planner',
        title: 'Inventor’s Notebook: pitch',
        prompt: 'Fill in your project pitch. It is saved only in this browser.',
        fields: [
          { label: 'Project track', hint: 'Story, Game, Art or Quiz' },
          { label: 'Project title', hint: 'e.g. Star Catcher Cat' },
          { label: 'Main hero', hint: 'Who is your main character? What do they look like?' },
          { label: 'What will the player do?', hint: 'Two sentences', long: true },
        ],
      },
    },
    environment: {
      kind: 'scratch',
      steps: ['Optional: explore sprites and backdrops for your hero. You will build properly in Week 34.'],
      expected: 'A first look at the sprites and backdrops you might use.',
    },
    debug: {
      intro: 'This pitch is too big. Pick the best way to shrink it.',
      activity: mc('Shrink the scope', 'Pitch: "My game will have 50 levels, 20 bosses and online multiplayer."', [q('How could you make it the right size?', ['Make 1 level with 1 enemy and a win screen', 'Add 50 more levels', 'Give up'], 0)]),
    },
    check: quiz([
      q('What is a capstone?', ['Your big final project', 'A kind of hat', 'A block'], 0),
      q('What does "scope" mean?', ['How big the project is', 'A telescope', 'A colour'], 0),
      q('Which idea is the right size?', ['A cat catching 5 stars', 'A huge 3D world', 'A game for a million players'], 0),
    ]),
    expected: 'A project pitch with a track, a title, a hero and what the player will do.',
  },
  {
    week: 33,
    platform: 'capstone-scratch',
    activityLabel: 'Task board (decomposition) + ordering',
    adaptation: CAPSTONE_NOTE,
    explain: [
      'Decomposition means breaking a big job into small pieces. A Lego castle is built brick by brick: foundation, walls, roof, flags.',
      'A milestone is a checkpoint. Our 4 milestones: 1. Set up the stage, 2. Move the hero, 3. Add the goal, 4. Win!',
      'Assets are the things you need: sprites, backdrops, sounds and variables. List them before you code.',
    ],
    vocab: {
      Decomposition: 'Breaking a big job into small parts.',
      Milestone: 'An important checkpoint.',
      Asset: 'A sprite, backdrop, sound or variable you need.',
      Wireframe: 'A simple sketch of the screen layout.',
      Plan: 'What you will do and in what order.',
    },
    guided: {
      intro: 'Decomposition Live Demo: "Catch the Star" game.',
      steps: ['Sticky note 1: Set up stage (night backdrop, cat sprite, star sprite).', 'Sticky note 2: Move the cat with arrow keys.', 'Sticky note 3: Star falls; if touching cat, change score by 1.', 'Sticky note 4: When score = 5, show "You Win!".'],
    },
    handsOn: {
      intro: 'Put the Catch the Star milestones in order.',
      activity: order('Milestones in order', 'Order the milestones from first to last.', ['Set up the stage and sprites', 'Make the hero move', 'Add the goal and score', 'Add the win screen']),
    },
    challenge: {
      task: 'Personal Project Blueprint: put your 4 milestone tasks on your task board, and list the sprites and backdrops you need.',
      criteria: ['I have 4 milestone tasks.', 'They are in a sensible order.', 'I listed my assets.'],
      activity: { type: 'task-board', title: 'My project task board', prompt: 'Add your tasks to To Do. Move them to Doing and Done as you work.', starterTasks: ['1. Set up stage', '2. Move hero', '3. Add goal', '4. Win!'] },
    },
    debug: {
      intro: 'This plan has a step in the wrong place.',
      activity: bug('Plan out of order', 'Find the misplaced milestone.', ['1. Add the win screen', '2. Set up stage', '3. Move hero', '4. Add goal and score'], 0, ['Move "Add the win screen" to the end', 'Delete "Move hero"', 'Swap 2 and 3'], 'You cannot win before there is a goal and score. The win screen comes last.'),
    },
    check: quiz([
      q('What is decomposition?', ['Breaking a big job into small parts', 'Deleting a project', 'A loop'], 0),
      q('Which is an asset?', ['A backdrop', 'A milestone', 'A tally'], 0),
      q('Why plan before coding?', ['So you know what sprites and steps you need', 'Planning is a waste of time', 'To make bugs'], 0),
    ]),
    expected: 'A 4-milestone task board and an asset checklist for your project.',
  },
  {
    week: 34,
    platform: 'capstone-scratch',
    activityLabel: 'Scratch workspace (version 1 build) + checklist',
    overrides: {
      objectives: [
        'Turn your planning blueprint steps into working Scratch scripts.',
        'Build the main player interaction (movement controls or moving between scenes).',
        'Finish a working first version that can be played or watched from start to end.',
      ],
    },
    approvedChange: 'The PDF allows Scratch or ScratchJr. GIAST CodeLab uses Scratch 3.0 only, as approved by GIAST.',
    explain: [
      'A prototype is a first working version. It does not need to be perfect. It needs to work!',
      'Build the main thing first: the controls or the scene changes. Decorations come later.',
      'Make sure everything resets when you press the green flag: positions, costumes, score.',
    ],
    vocab: {
      Prototype: 'A first, simple working version.',
      'Version 1': 'The first version you can try.',
      Implementation: 'Turning a plan into code.',
      Baseline: 'The basic thing that must work.',
      Build: 'To make or code something.',
    },
    guided: {
      intro: 'First Script Checkpoint.',
      steps: ['Add "when green flag clicked" to your hero.', 'Set the starting position with "go to x: … y: …".', 'Add your main control (arrow keys, or scene changes for a story).', 'Press the green flag. Does it work from start to end?'],
    },
    handsOn: {
      intro: 'Use this checklist to make sure Version 1 works.',
      activity: checklist('Version 1 checklist', 'Tick each item when it works in your project.', ['The project starts with the green flag.', 'The hero starts in the same place every time.', 'The main control works (moving or scene change).', 'Something happens when the goal is reached.']),
    },
    environment: {
      kind: 'scratch',
      steps: ['Build milestones 1 and 2 from your task board.', 'Then build milestone 3 (the goal).', 'Download a copy at the end of the session.'],
      expected: 'Version 1.0: a project that runs from the green flag with the main mechanic working.',
    },
    challenge: {
      task: 'Sprint 1 Coding: build your hero’s controls, your backdrop and your main interactive sprite.',
      criteria: ['It runs when the green flag is pressed.', 'The main mechanic works.', 'It does not crash or freeze.'],
    },
    debug: {
      intro: 'Where should time go in Sprint 1?',
      activity: mc('Spend time wisely', 'You have 30 minutes left.', [q('What is the best use of your time?', ['Make the hero move first', 'Colour the hero’s shoes for 30 minutes', 'Pick 20 different backdrops'], 0, 'Get the main mechanic working first. Decorations can come in Week 36.')]),
    },
    check: quiz([
      q('What is a prototype?', ['A first working version', 'The final version', 'A sound'], 0),
      q('What should you build first?', ['The main mechanic', 'Fancy decorations', 'The credits'], 0),
      q('How do you keep a copy safe?', ['Download the .sb3 file', 'Close the tab', 'Clear browser data'], 0),
    ]),
    expected: 'Capstone Version 1.0: a working, playable or watchable core project.',
  },
  {
    week: 35,
    platform: 'capstone-scratch',
    activityLabel: 'Scratch workspace + find the error (rubber duck) + bug report',
    explain: [
      'Bugs are normal! Every coder has them. Testing helps us find them.',
      'Test one thing at a time. Does the right arrow work? Then the left? Then the score?',
      'Rubber duck debugging: explain your code out loud, one block at a time, to a toy (or a friend). Often you hear the bug yourself!',
    ],
    vocab: {
      Debug: 'Find and fix mistakes.',
      Bug: 'A mistake in code.',
      Test: 'Try something to see if it works.',
      Isolate: 'Look at one part by itself.',
      Fix: 'Make it work properly.',
      Solution: 'What makes it work.',
    },
    guided: {
      intro: 'Live Bug Hunt: three common bugs.',
      steps: ['Sprite flies off the screen → add "if on edge, bounce" or check your x and y numbers.', 'Loop does not repeat → is the block inside the loop?', 'Score goes up wrongly → is "set score to 0" at the start? Does the coin hide after collecting?'],
    },
    handsOn: {
      intro: 'Rubber duck practice: read this script line by line and find the bug.',
      activity: bug('Score jumps by 100', 'A coin should add 1 point. Read each line like a rubber duck, then click the bug.', ['when green flag clicked', 'show', 'wait until touching Player?', 'change score by 1', 'wait until touching Player?', 'change score by 1'], 4, ['Replace the second wait/change with "hide"', 'Delete "show"', 'Change 1 to 100'], 'The coin stays visible, so it can be collected again. It should hide after the first point.', true),
    },
    environment: {
      kind: 'scratch',
      steps: ['Test one feature at a time.', 'Ask a partner to test your project for 10 minutes and write a bug report.', 'Fix the bugs, then download Version 2.0.'],
      expected: 'A tested project with the bugs from the bug report fixed.',
    },
    challenge: {
      task: 'Peer Testing Circle: swap with a testing partner, write a bug report for their project, then fix the bugs in yours.',
      criteria: ['I tested one thing at a time.', 'I wrote at least one bug report.', 'I fixed at least one bug and can explain why it happened.'],
      activity: { type: 'planner', title: 'Bug report slip', prompt: 'Fill in a bug report.', fields: [{ label: 'What I did', hint: 'e.g. pressed the up arrow' }, { label: 'What I expected', hint: 'e.g. the cat moves up' }, { label: 'What happened', hint: 'e.g. the cat moved left' }, { label: 'How I fixed it', hint: 'e.g. changed x to y', long: true }] },
    },
    debug: {
      intro: 'How should a coder feel when code fails?',
      activity: tf('Debugging mindset', 'True or false?', [
        ['Bugs mean I am bad at coding.', false, 'Every coder has bugs. Fixing them is part of coding.'],
        ['Testing one thing at a time helps me find bugs.', true],
        ['Explaining code out loud can help me spot bugs.', true],
      ]),
    },
    check: quiz([
      q('What is rubber duck debugging?', ['Explaining your code out loud, step by step', 'Giving a duck a computer', 'Deleting code'], 0),
      q('Your sprite flies off the screen. What could help?', ['if on edge, bounce', 'Delete the sprite', 'Add more sounds'], 0),
      q('Why test one thing at a time?', ['So you know exactly what is broken', 'It is faster to test nothing', 'For fun only'], 0),
    ]),
    expected: 'Prototype 2.0, tested and with bugs fixed, plus a bug report.',
  },
  {
    week: 36,
    platform: 'capstone-scratch',
    activityLabel: 'Scratch workspace + feature menu (checklist) + find the error',
    explain: [
      'Polish makes a project feel special: a victory sound, confetti, a voice intro or a secret Easter egg.',
      'Choose 2 polish features. Do not add 20 sounds at once; that becomes a noisy mess!',
      'An Easter egg is a hidden surprise, like a character that appears when you click 3 times.',
    ],
    vocab: {
      Feature: 'Something your project can do.',
      Polish: 'Small touches that make it great.',
      'Easter Egg': 'A hidden surprise.',
      'Sound Effect': 'A short sound for an action.',
      Flair: 'Your own special style.',
      'Level Up': 'Make it even better.',
    },
    guided: {
      intro: 'Adding Sparkle and Fanfare.',
      steps: ['Pick a victory sound in the Sounds tab (or record one).', 'Play it once when the player wins.', 'Make a confetti sprite: when I receive win → repeat 20 → create clone of myself.', 'Clones fall and change colour.'],
    },
    handsOn: {
      intro: 'Pick 2 features from the Feature Menu and tick them when they work.',
      activity: checklist('Feature menu', 'Tick at least 2 features you added.', ['Voice intro (recorded or typed speech)', 'Secret Easter egg', 'Special power-up', 'Victory screen with fanfare', 'Second costume or colour choice']),
    },
    environment: {
      kind: 'scratch',
      steps: ['Add at least 2 polish features.', 'Test that sounds do not all play at once.', 'Download your improved project.'],
      expected: 'Your project with at least two new creative features.',
    },
    challenge: {
      task: 'Feature Polish Sprint: add 2 polish features from the Feature Menu.',
      criteria: ['I added at least 2 new features.', 'They work every time.', 'Sounds play at the right moments, not all at once.'],
    },
    debug: {
      intro: 'The victory sound plays forever and never stops!',
      activity: bug('Endless fanfare', 'Find the bug.', ['when I receive win', 'forever', '    play sound Fanfare until done', 'end'], 1, ['Remove "forever" so the sound plays once', 'Add another forever', 'Change Fanfare to Pop'], 'Forever repeats the sound endlessly. Play it once.', true),
    },
    check: quiz([
      q('What is an Easter egg in a project?', ['A hidden surprise', 'A chocolate', 'A bug'], 0),
      q('How many polish features should you add this week?', ['At least 2', '50', 'None'], 0),
      q('What happens if many sounds play at once?', ['It gets noisy and confusing', 'It sounds perfect', 'Nothing'], 0),
    ]),
    expected: 'An enhanced capstone with custom sounds, animations and creative features.',
  },
  {
    week: 37,
    platform: 'capstone-scratch',
    activityLabel: 'Presentation planner + ordering',
    explain: [
      'A great presentation is short and clear. Use the 3-point formula: 1. Smile and say your project’s name. 2. Show the magic (live demo). 3. Share the hard part you solved.',
      'Look at your audience, speak clearly, and show the screen. Do not just read from paper.',
      'Add a title, instructions and credits in your project so viewers know what to do.',
    ],
    vocab: {
      Rehearse: 'Practise before the real show.',
      Present: 'Show and talk about your work.',
      Demonstrate: 'Show how something works.',
      Hook: 'An exciting start that grabs attention.',
      Pride: 'Feeling happy about what you made.',
      Reflection: 'Thinking about what you learned.',
    },
    guided: {
      intro: 'Model Presentation.',
      steps: ['"Hi! My project is Star Catcher Cat."', '"Watch: I use the arrow keys to catch stars."', '"My favourite block is \'if touching Star\' because it gives points."', '"The hardest part was the score going up twice. I fixed it by hiding the star."'],
    },
    handsOn: {
      intro: 'Put the presentation parts in order.',
      activity: order('Presentation order', 'Order the parts of your 90-second presentation.', ['Title and hook', 'Live demo', 'Favourite code block', 'Proudest challenge solved']),
    },
    challenge: {
      task: 'Partner Rehearsal: practise your 90-second walkthrough twice with a timer, then fill in your cue card.',
      criteria: ['My presentation is under 2 minutes.', 'I show the project live.', 'I explain one script and one challenge I solved.'],
      activity: { type: 'planner', title: 'Presentation cue card', prompt: 'Write short notes for each part.', fields: [{ label: 'Title and hook', hint: 'Smile! Say your project name and one exciting thing.' }, { label: 'Live demo', hint: 'What will you show?' }, { label: 'Favourite code block', hint: 'Which block and why?' }, { label: 'Proudest challenge solved', hint: 'The trickiest bug you fixed', long: true }] },
    },
    environment: {
      kind: 'scratch',
      steps: ['Add a title screen and instructions.', 'Add credits: your coder nickname and any sounds you used.', 'Practise your demo with the green flag.'],
      expected: 'Your final project with title, instructions and credits.',
    },
    debug: {
      intro: 'What should you do in a presentation?',
      activity: tf('Presenting tips', 'True or false?', [
        ['Read every word from a paper without looking up.', false, 'Look at your audience and show your screen.'],
        ['Show your project working live.', true],
        ['Rush as fast as you can.', false, 'Speak clearly and calmly.'],
      ]),
    },
    check: quiz([
      q('What is a hook?', ['An exciting start', 'A block', 'The end'], 0),
      q('How long should your presentation be?', ['About 90 seconds', '1 hour', '5 seconds'], 0),
      q('Where do credits go?', ['In your project notes or an end screen', 'Nowhere', 'In a loop'], 0),
    ]),
    expected: 'A rehearsal cue card and a polished project with title, instructions and credits.',
  },
  {
    week: 38,
    platform: 'capstone-scratch',
    activityLabel: 'Quality assurance checklist + Scratch workspace + feedback',
    adaptation: CAPSTONE_NOTE,
    explain: [
      'Quality assurance (QA) means checking everything works before the big day.',
      'Do not add a giant new feature at the last minute; it might break your working project!',
      'Celebrate your classmates. Write encouragement notes about what they did well.',
    ],
    vocab: {
      'Quality Assurance': 'Checking that everything works well.',
      Exhibition: 'A show where people see your work.',
      Craftsmanship: 'Doing careful, good-quality work.',
      Ready: 'Prepared for the show.',
      Celebrate: 'Be happy together about something great.',
    },
    guided: {
      intro: 'Showcase Tech Dry Run.',
      steps: ['Open your project from your downloaded .sb3 file to check it loads.', 'Run it from start to finish twice.', 'Check the sound volume.', 'Put your notebook (or printed plan) next to your device.'],
    },
    handsOn: {
      intro: 'QA checklist: tick each check when it passes.',
      activity: checklist('Showcase readiness', 'Tick each check.', ['My .sb3 file opens correctly.', 'It works from start to finish.', 'Sounds are not too loud.', 'Instructions are on screen.', 'My notebook or plan is ready to show.']),
    },
    environment: {
      kind: 'scratch',
      steps: ['Open your final .sb3 to test that it loads.', 'Fix only small things. No big new features today!', 'Download the final version.'],
      expected: 'A final project that loads reliably and runs from start to finish.',
    },
    challenge: {
      task: 'Creation Lab Final Polish: test your project with a grown-up, then write encouragement notes for two classmates.',
      criteria: ['My project passed every QA check.', 'I wrote 2 encouragement notes.'],
      activity: { type: 'feedback', title: 'Wall of Pride notes', prompt: 'Write one thing you are proud of, and kind notes for classmates.', sampleFeedback: ['I am proud that I fixed the score bug!', 'Great job on your music, Mia!'] },
    },
    debug: {
      intro: 'It is 10 minutes before the show. What should you do?',
      activity: mc('Last-minute choice', 'Your project works well.', [q('What is the best choice?', ['Test it once more and keep it safe', 'Add a huge new level now', 'Delete half the code'], 0, 'Big changes at the last minute can break a working project.')]),
    },
    check: quiz([
      q('What does QA stand for?', ['Quality Assurance', 'Quick Animation', 'Question Answer'], 0),
      q('Why test your downloaded .sb3?', ['To be sure it opens on show day', 'To delete it', 'No reason'], 0),
      q('What is craftsmanship?', ['Careful, good-quality work', 'A spaceship', 'A sound'], 0),
    ]),
    expected: 'A showcase-ready project station: project, plan and notebook ready for family.',
  },
  {
    week: 39,
    platform: 'capstone-scratch',
    activityLabel: 'Reflection planner + Scratch workspace + knowledge review',
    adaptation: CAPSTONE_NOTE + ' Certificates are given by GIAST in class; GIAST CodeLab does not store or issue certificates.',
    explain: [
      'Today is the Logic Bloom Showcase! You will show your project and explain your code.',
      'Explain one script: what starts it, what it does, and why.',
      'Think about your journey: from unplugged robots in Week 1 to your own project now. Think. Code. Create. Solve. Grow!',
      'If a glitch happens during the demo, smile and explain what you would check. That is what real coders do.',
    ],
    vocab: {
      Graduation: 'Finishing a course and celebrating.',
      Innovator: 'Someone who makes new things.',
      Certificate: 'A paper that shows you finished.',
      Achievement: 'Something great you did.',
      Future: 'What comes next.',
    },
    guided: {
      intro: 'Showcase day plan.',
      steps: ['Open your project.', 'Say the Logic Bloom motto: Think. Code. Create. Solve. Grow!', 'Guide your visitors: let them play, then explain one script.', 'Share what you are proud of.'],
    },
    handsOn: {
      intro: 'Year review: how much do you remember?',
      activity: match('Logic Bloom review', 'Match each word to its meaning.', [
        ['Algorithm', 'A list of steps in order'],
        ['Loop', 'Blocks that repeat'],
        ['Variable', 'A named box that stores a value, like a score'],
        ['Condition', 'A true-or-false question, like touching Lava?'],
        ['Event', 'Something that starts a script, like a click'],
      ]),
    },
    environment: {
      kind: 'scratch',
      steps: ['Open your final project to demonstrate.', 'Let your visitors try it.', 'Remember: keep your .sb3 file safe so you can keep coding at home.'],
      expected: 'Your final project, demonstrated live.',
    },
    challenge: {
      task: 'Family Demonstration Expo: guide your family through your project and explain your code. Then reflect on your journey.',
      criteria: ['I demonstrated my project live.', 'I explained how one script works.', 'I reflected on what I learned.'],
      activity: { type: 'planner', title: 'My Logic Bloom reflection', prompt: 'Think about your 39-week journey.', fields: [{ label: 'My favourite project this year', hint: 'Which one and why?' }, { label: 'The hardest bug I fixed', hint: 'What happened and how did you fix it?', long: true }, { label: 'What I want to code next', hint: 'At home in Scratch, or in your next GIAST course' }] },
    },
    debug: {
      intro: 'A glitch happens during your demo. What do you do?',
      activity: mc('Calm coder', 'The sprite gets stuck during the demo.', [q('What is the best response?', ['Smile, press the green flag to restart, and explain what you would check', 'Run away', 'Say coding is bad'], 0)]),
    },
    check: quiz([
      q('What is the Logic Bloom motto?', ['Think. Code. Create. Solve. Grow!', 'Run. Jump. Stop.', 'Eat. Sleep. Repeat.'], 0),
      q('Where can you keep coding at home?', ['In Scratch, using your downloaded .sb3 files', 'Nowhere', 'Only at school'], 0),
      q('When explaining a script, say…', ['what starts it and what it does', 'nothing', 'only its colour'], 0),
    ]),
    expected: 'A live capstone presentation, an explanation of your code and a reflection on your learning journey.',
  },
];

