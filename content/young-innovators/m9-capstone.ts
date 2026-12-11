import type { LessonContent } from '../../src/courses/types';
import { checklist, q, quiz, sort } from '../helpers';

const CAPSTONE_NOTE =
  'Capstones are built in Scratch inside GIAST CodeLab (export your .sb3 to keep it). Students on the Python track build in their Colab notebook instead. Paper forms and Kanban sticky boards are replaced by the built-in planner and task board.';

/** Young Innovators Module 9: Independent Capstone & Showcase (Weeks 64–69). Source: Young Innovators PDF pages 85–90. */
export const lessons: LessonContent[] = [
  {
    week: 64,
    platform: 'capstone-scratch',
    activityLabel: 'Capstone proposal planner + scope categorisation + MCQ',
    adaptation: CAPSTONE_NOTE,
    explain: [
      'A capstone is your final, independent project. It shows everything you have learned.',
      'Pick a track: Original Arcade Game, Scientific Simulation, Generative Art Experience, or Tech-for-Good Invention.',
      'Scope is how big the project is. You have 6 weeks: aim for something small that you can make really good.',
      'A Definition of Done lists measurable success criteria, e.g. "a player can finish 2 levels and see a final score".',
    ],
    vocab: {
      Capstone: 'A final project that brings all your learning together.',
      Scope: 'How big a project is and what it includes.',
      Track: 'The type of project you choose.',
      'Definition of Done': 'Clear, checkable criteria that say when the project is finished.',
      Feasibility: 'Whether you can really build it in the time you have.',
      Proposal: 'A written plan asking to start a project.',
    },
    guided: {
      intro: 'The Capstone Menu.',
      steps: [
        'Arcade Game: e.g. a 2-level platformer with lives and a score (Modules 2–3).',
        'Scientific Simulation: e.g. a predator–prey model with sliders and a graph (Module 5).',
        'Generative Art: e.g. an interactive pen kaleidoscope with music (Module 4).',
        'Tech-for-Good: e.g. a reminder or helper tool for a real user (Modules 6–7).',
        'Goldilocks test: too small? too big? just right for 6 weeks?',
      ],
    },
    handsOn: {
      intro: 'Goldilocks Test: is each proposal too small, too big or just right for 6 weeks?',
      activity: sort('Goldilocks test', 'Sort each capstone idea.', ['Too small', 'Just right', 'Too big'], [
        ['A sprite that says "hello"', 0],
        ['A 2-level platformer with lives, score and a title screen', 1],
        ['An online multiplayer world with 20 levels and chat', 2],
        ['An ecosystem simulation with 3 species, sliders and a population graph', 1],
        ['A single square drawn with the pen', 0],
        ['A full app that replaces the school website', 2],
      ]),
    },
    challenge: {
      task: 'Submit your Official Capstone Proposal: track, title, core mechanic and 3 measurable success criteria.',
      criteria: ['Track and title chosen.', 'Core mechanic described in one sentence.', '3 measurable success criteria.'],
      activity: { type: 'planner', title: 'Capstone proposal', prompt: 'Your official proposal.', fields: [{ label: 'Track', hint: 'Arcade Game / Simulation / Generative Art / Tech-for-Good' }, { label: 'Title', hint: 'A working title' }, { label: 'Core mechanic', hint: 'The one thing it must do', long: true }, { label: 'Success criterion 1', hint: 'Measurable, e.g. "a player can finish level 1"' }, { label: 'Success criterion 2', hint: 'Measurable' }, { label: 'Success criterion 3', hint: 'Measurable' }, { label: 'Skills from earlier modules', hint: 'e.g. clones, variables, pen, functions' }] },
    },
    debug: {
      intro: 'De-scope an over-ambitious proposal.',
      activity: quiz([
        q('A proposal plans 20 levels in 6 weeks. The best fix is…', ['Build 2 polished, balanced levels', 'Keep 20 and work faster', 'Remove all levels'], 0),
        q('"Make it fun" as a success criterion is weak because…', ['you cannot measure it clearly', 'fun is bad', 'it is too short'], 0),
        q('Which is a measurable success criterion?', ['The timer counts down from 60 and ends the game at 0', 'The game is awesome', 'People like it a lot'], 0),
      ], 'De-scoping', 'Choose the best answer.'),
    },
    check: quiz([
      q('Scope means…', ['how big the project is', 'a telescope', 'the score'], 0),
      q('A Definition of Done is…', ['checkable criteria for finished', 'the last line of code', 'a deadline'], 0),
      q('For a 6-week capstone you should aim for…', ['small and polished', 'as big as possible', 'no plan'], 0),
    ]),
    expected: 'An official capstone proposal with a track, a core mechanic and 3 measurable success criteria.',
  },
  {
    week: 65,
    platform: 'capstone-scratch',
    activityLabel: 'Wireframe + task board (3 sprints) + asset checklist',
    adaptation: CAPSTONE_NOTE,
    explain: [
      'Break the capstone into three sprints: Sprint 1 = MVP (core mechanic), Sprint 2 = features, Sprint 3 = polish.',
      'A user journey flowchart shows every screen and state: title → play → win/lose → restart.',
      'An asset inventory lists every sprite, backdrop, sound and variable you will need.',
      'Spotting a missing variable or event on paper is much faster than finding it in code later.',
    ],
    vocab: {
      Blueprint: 'A detailed plan of what you will build.',
      'Asset Inventory': 'A list of every sprite, sound, backdrop and variable needed.',
      'Sprint Schedule': 'The plan for what gets built in each sprint.',
      Wireframe: 'A simple box sketch of a screen.',
      Milestone: 'A checkpoint that shows progress.',
    },
    guided: {
      intro: 'Mapping a space exploration game into task cards.',
      steps: [
        'Sprint 1: rocket moves; asteroids fall; collision ends game.',
        'Sprint 2: score, lives, levels, sounds.',
        'Sprint 3: title screen, instructions, credits, effects.',
        'Asset inventory: rocket, asteroid, star backdrop, boom sound; variables score, lives, state.',
      ],
    },
    handsOn: {
      intro: 'Sketch your title screen and main play screen.',
      activity: { type: 'wireframe', title: 'Capstone screens', prompt: 'Add the parts of your main screen. Remember a way to restart.', parts: ['Title', 'Start button', 'Instructions', 'Player / main sprite', 'Score', 'Lives or timer', 'Restart button', 'Credits button', 'Sliders or controls'], minParts: 5 },
    },
    challenge: {
      task: 'Build your Master Capstone Blueprint: flowchart, wireframes, asset catalogue and 3 sprint milestones.',
      criteria: ['All screens and states listed.', 'Every asset and variable catalogued.', 'Tasks split into 3 sprints.'],
      activity: { type: 'task-board', title: 'Capstone sprint board', prompt: 'Add tasks, tagging each with S1, S2 or S3.', starterTasks: ['S1: core mechanic', 'S1: green flag reset', 'S2: score and lives', 'S2: sounds', 'S3: title screen', 'S3: credits'] },
    },
    debug: {
      intro: 'Asset inventory audit: tick each item once you have checked it is in your plan.',
      activity: checklist('Asset audit', 'Check your blueprint for missing pieces before you code.', [
        'Every sprite in the wireframes appears in the asset list.',
        'Every sound effect is listed.',
        'Every variable has a name, a starting value and a purpose.',
        'Every screen has an event that leads to it (e.g. a broadcast).',
        'There is a restart path after win and lose.',
        'Plan B written for the hardest feature.',
      ]),
    },
    check: quiz([
      q('Sprint 1 should contain…', ['the core mechanic (MVP)', 'only the credits', 'the music'], 0),
      q('An asset inventory lists…', ['sprites, sounds, backdrops and variables', 'only bugs', 'the testers'], 0),
      q('Why plan before coding?', ['Missing pieces are cheaper to fix on paper', 'Coding is not allowed', 'It looks nice'], 0),
    ]),
    expected: 'A complete capstone blueprint: screens, asset catalogue and 3-sprint task board.',
  },
  {
    week: 66,
    platform: 'capstone-scratch',
    activityLabel: 'Scratch workspace (Sprint 1 MVP) + smoke-test checklist',
    adaptation: CAPSTONE_NOTE,
    explain: [
      'Sprint 1 builds the core loop: the main thing your project does over and over.',
      'Start every project with clean initialisation: when green flag clicked → set every variable, position and costume.',
      'Use a "state" variable (title, playing, game over) to control what is happening.',
      'Commit to "working" before "pretty": placeholder art is fine this week.',
    ],
    vocab: {
      'Sprint 1': 'The first build sprint: the core mechanic.',
      Implementation: 'Turning a plan into working code.',
      Baseline: 'The first working version to build on.',
      'Core Loop': 'The main repeating action of a game or simulation.',
      MVP: 'Minimum Viable Product: the smallest version that works.',
    },
    guided: {
      intro: 'Rock-solid baseline code.',
      steps: [
        'when green flag clicked → set score to 0, set lives to 3, set state to "playing".',
        'go to x: 0 y: -120, switch costume to normal, show.',
        'forever → if state = "playing" then (core loop).',
        'Test: press the green flag 3 times in a row. Is it identical every time?',
      ],
    },
    handsOn: {
      intro: 'Sprint 1 build: tick the smoke test as you go.',
      activity: checklist('Sprint 1 smoke test', 'Tick each only when it really works.', [
        'Green flag resets every variable.',
        'All sprites start in the right place and costume.',
        'The core mechanic responds to input.',
        'Win or lose state can be reached.',
        'Stop + green flag starts cleanly again.',
        'Exported a backup .sb3.',
      ]),
    },
    environment: {
      kind: 'scratch',
      starterNote: 'Start from a new project, or import your own .sb3 (for example from Module 3 or 7). Python-track students work in their Colab notebook.',
      steps: [
        'Add placeholder sprites from your asset inventory.',
        'Write the green-flag initialisation script.',
        'Build the core loop.',
        'Run the smoke test checklist.',
        'Export "capstone-v1.sb3".',
      ],
      expected: 'Capstone Version 1.0: the core mechanic works end to end.',
    },
    challenge: {
      task: 'Build, test and verify your core mechanic, completing all Sprint 1 tasks on your board.',
      criteria: ['All Sprint 1 tasks done.', 'Smoke test passed.', 'Backup exported.'],
    },
    debug: {
      intro: 'Smoke-test failure: the score starts at last game’s value.',
      activity: quiz([
        q('After pressing the green flag the score still shows 25. The fix is…', ['Add "set score to 0" under when green flag clicked', 'Delete the score', 'Press the flag twice'], 0),
        q('The game freezes when it starts. A likely cause is…', ['A forever loop with no wait waiting for something that never happens', 'Too many costumes', 'The backdrop colour'], 0),
      ], 'Smoke-test fixes', 'Choose the best fix.'),
    },
    check: quiz([
      q('The core loop is…', ['the main repeating action', 'the credits', 'the title'], 0),
      q('Initialisation means…', ['setting starting values when the project starts', 'adding art', 'deleting sprites'], 0),
      q('A state variable is useful for…', ['controlling which part of the game is active', 'storing sounds', 'naming sprites'], 0),
    ]),
    extension: 'Add debug hotkeys (e.g. press 2 to jump to level 2) for faster testing.',
    expected: 'Capstone Version 1.0, exported as .sb3, with a passed smoke test.',
  },
  {
    week: 67,
    platform: 'capstone-scratch',
    activityLabel: 'Feedback log + bug-triage categorisation + Scratch workspace (Sprint 2)',
    adaptation: CAPSTONE_NOTE,
    explain: [
      'Alpha testing: classmates test your project and report bugs and confusing moments.',
      'Bug triage means deciding what to fix first using Impact vs Effort: fix high-impact, low-effort bugs first.',
      'Some feedback can wait (defer) and some you may decide not to act on. That is a decision, not a failure.',
      'After fixes, run a regression check: did anything else break?',
    ],
    vocab: {
      'Alpha Test': 'Early testing by other people.',
      'Bug Triage': 'Sorting bugs by how important and how hard they are.',
      Regression: 'A bug where something that used to work breaks.',
      Refactor: 'Improve code without changing what it does.',
      Polish: 'Small improvements that make it feel finished.',
    },
    guided: {
      intro: 'Triaging five tester comments.',
      steps: [
        '"Game crashes when I get 10 points" → high impact: fix now.',
        '"Can’t tell where to start" → high impact, low effort: fix now.',
        '"Could there be a boss level?" → big effort: defer to later.',
        '"Make the player purple" → low impact: maybe in polish.',
      ],
    },
    handsOn: {
      intro: 'Log your peer test results.',
      activity: { type: 'feedback', title: 'Peer testing log', prompt: 'Record each bug or comment, who reported it and how serious it is.', sampleFeedback: ['Tester A: lives went below 0 and the game kept going (critical).', 'Tester B: did not know which key jumps (high).', 'Tester B: wants more levels (later).'] },
    },
    environment: {
      kind: 'scratch',
      starterNote: 'Import your "capstone-v1.sb3".',
      steps: ['Import your V1 project.', 'Fix the #1 critical bug first.', 'Add your Sprint 2 features (sounds, scoring rewards, levels).', 'Re-run your smoke test (regression).', 'Export "capstone-v2.sb3".'],
      expected: 'Capstone Version 2.0 with critical bugs fixed and Sprint 2 features added.',
    },
    challenge: {
      task: 'Triage feedback, fix critical bugs and add your Sprint 2 features.',
      criteria: ['#1 critical bug fixed.', 'At least 2 Sprint 2 features added.', 'Regression check passed.'],
    },
    debug: {
      intro: 'Impact vs Effort triage.',
      activity: sort('Bug triage', 'Decide what to do with each report.', ['Fix now', 'Later / maybe'], [
        ['Game crashes at 10 points', 0, 'Critical: high impact.'],
        ['Players cannot find the start button', 0, 'High impact, low effort.'],
        ['Add a whole new boss world', 1, 'High effort: defer.'],
        ['Lives can go below 0', 0],
        ['Change the player to purple', 1, 'Low impact.'],
        ['Add online leaderboards', 1, 'Big effort and needs accounts: out of scope.'],
      ]),
    },
    check: quiz([
      q('Which bug should be fixed first?', ['A crash that stops the game', 'A colour preference', 'A wish for more levels'], 0),
      q('Regression means…', ['a fix broke something that used to work', 'going up a level', 'a new feature'], 0),
      q('Deferring feedback means…', ['deciding to handle it later', 'ignoring all testers', 'deleting the project'], 0),
    ]),
    extension: 'Add an accessibility feature: visual cues for sounds, or full keyboard controls.',
    expected: 'A triaged bug list and Capstone Version 2.0 exported as .sb3.',
  },
  {
    week: 68,
    platform: 'capstone-scratch',
    activityLabel: 'Scratch workspace (polish) + regression checklist + talk planner',
    adaptation: CAPSTONE_NOTE + ' Canva is not used: a project thumbnail can be drawn in the Scratch paint editor.',
    explain: [
      'Polish makes a project feel finished: sound effects, celebration effects, clear instructions and smooth transitions.',
      'Every project needs a title screen, instructions, credits (with attribution) and a clean restart after the end.',
      'A tech talk explains what you built, how it works and what you learned, in 2 minutes.',
      'Rehearse with a timer. Practise your live demo so you know exactly what to click.',
    ],
    vocab: {
      Polish: 'Final improvements that make a project feel finished.',
      Fanfare: 'A celebratory sound or effect.',
      'Tech Talk': 'A short presentation about a technical project.',
      Rehearsal: 'Practising before the real performance.',
      Credits: 'A list of who made the project and its assets.',
      Presentation: 'Showing and explaining your work to an audience.',
    },
    guided: {
      intro: 'A 2-minute talk structure.',
      steps: ['0:00 Hook: one sentence about why you built it.', '0:15 Live demo of the core mechanic.', '1:00 How it works: one clever piece of code.', '1:30 What testing taught you and what you changed.', '1:50 Thank you + questions.'],
    },
    handsOn: {
      intro: 'Final regression smoke test before the showcase.',
      activity: checklist('Showcase-ready check', 'Run your project in full screen and tick each check.', [
        'Loads cleanly and works in full screen.',
        'Title screen with instructions.',
        'Credits include every remixed asset (attribution).',
        'Sound levels are balanced.',
        'Controls respond instantly.',
        'Restart works after win and lose.',
        'Final .sb3 exported and saved in two places.',
      ]),
    },
    environment: {
      kind: 'scratch',
      starterNote: 'Import your "capstone-v2.sb3".',
      steps: ['Add a title screen and instructions.', 'Add celebration effects and sound fanfares.', 'Add a credits screen with attribution.', 'Run the showcase-ready check.', 'Export "capstone-final.sb3".'],
      expected: 'A polished, showcase-ready capstone exported as .sb3.',
    },
    challenge: {
      task: 'Apply final polish, finish instructions and credits, and complete your presentation cue card.',
      criteria: ['Title, instructions and credits present.', 'Showcase-ready check passed.', '2-minute talk rehearsed twice.'],
      activity: { type: 'planner', title: 'Tech talk cue card', prompt: 'Plan your 2-minute talk.', fields: [{ label: 'Hook', hint: 'Why you built it' }, { label: 'Demo steps', hint: 'What you will click, in order', long: true }, { label: 'How it works', hint: 'One clever piece of code', long: true }, { label: 'What testing taught me', hint: 'One change you made' }, { label: 'Closing line', hint: 'Thank you + invite questions' }] },
    },
    debug: {
      intro: 'Rehearsal feedback.',
      activity: { type: 'feedback', title: 'Rehearsal notes', prompt: 'Your partner times your talk and records polish notes.', sampleFeedback: ['Talk was 2:40: cut the history part.', 'Speak louder at the start.', 'Demo: show the win screen too.'] },
    },
    check: quiz([
      q('Which belongs in polish?', ['Sound effects and a title screen', 'Starting the core mechanic', 'Choosing a track'], 0),
      q('Credits should include…', ['everyone whose work you used', 'only your name', 'nothing'], 0),
      q('How long is the tech talk?', ['About 2 minutes', '20 minutes', '10 seconds'], 0),
    ]),
    expected: 'A polished final capstone (.sb3) and a rehearsed 2-minute tech talk.',
  },
  {
    week: 69,
    platform: 'capstone-scratch',
    activityLabel: 'Showcase feedback + reflection planner + course review MCQ',
    adaptation: CAPSTONE_NOTE + ' Certificates and medals are awarded by GIAST in person; GIAST CodeLab does not issue them.',
    explain: [
      'Today you present your capstone to families, school leaders and friends.',
      'At your booth, let visitors play while you explain the code behind what they see.',
      'If something goes wrong in a live demo, stay calm: explain what happened and how you would fix it. That is real engineering.',
      'Reflect on your journey: from algorithms and Scratch to game design, art, simulations, AI ethics, engineering and Python.',
    ],
    vocab: {
      Graduation: 'Celebrating the completion of a course.',
      'Capstone Defense': 'Explaining and justifying your final project to an audience.',
      Achievement: 'Something you succeeded at through effort.',
      Innovator: 'Someone who creates new ideas and solutions.',
      Legacy: 'What you leave behind for others.',
      Future: 'What comes next on your learning journey.',
    },
    guided: {
      intro: 'Hosting your exhibition booth.',
      steps: ['Greet the visitor and give a one-line pitch.', 'Hand them the controls.', 'Point out one clever piece of code while they play.', 'Ask: "What would you add?" and note it down.'],
    },
    handsOn: {
      intro: 'Family Exhibition Expo: collect visitor feedback.',
      activity: { type: 'feedback', title: 'Visitor feedback', prompt: 'Write down what visitors said and asked.', sampleFeedback: ['Grandma: loved the music. Asked how the score works.', 'Principal: suggested a two-player mode.'] },
    },
    challenge: {
      task: 'Deliver your Capstone Defense Talk, answer audience questions, and write your 69-week reflection.',
      criteria: ['Talk delivered with a live demo.', 'At least one audience question answered.', 'Reflection written.'],
      activity: { type: 'planner', title: 'My Young Innovators reflection', prompt: 'Look back on 69 weeks.', fields: [{ label: 'My proudest project', hint: 'From any module', long: true }, { label: 'A hard bug I beat', hint: 'What was it and how did you fix it?', long: true }, { label: 'Biggest thing I learned', hint: 'About coding or about myself' }, { label: 'What I will build next', hint: 'Your next idea' }] },
    },
    debug: {
      intro: 'Live demo poise: what is the best response?',
      activity: quiz([
        q('A visitor finds a bug during the demo. You…', ['Stay calm, explain what likely caused it and how you would fix it', 'Close the project and walk away', 'Blame the visitor'], 0),
        q('A visitor asks how the score works. You…', ['Show the script that changes the score and explain it', 'Say "it just does"', 'Ignore the question'], 0),
      ], 'Demo poise', 'Choose the best response.'),
    },
    check: quiz([
      q('Which module introduced text-based Python?', ['Module 8', 'Module 2', 'Module 5'], 0),
      q('Which module was about AI literacy and responsible computing?', ['Module 6', 'Module 3', 'Module 1'], 0),
      q('In engineering, after user testing comes…', ['iterate and improve', 'give up', 'start a new idea'], 0),
    ], 'Course review'),
    expected: 'A delivered capstone defense, visitor feedback and a 69-week reflection.',
  },
];
