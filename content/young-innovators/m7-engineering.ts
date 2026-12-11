import type { LessonContent } from '../../src/courses/types';
import { bug, checklist, match, order, q, quiz, sort } from '../helpers';

const PAPER_TOOLS =
  'Paper notebooks, sticky notes and worksheets are replaced by the built-in engineering tools (problem statement, idea organiser, wireframe, checklist, feedback, task board). Students may still use paper alongside.';

/** Young Innovators Module 7: Invention & Design Engineering (Weeks 51–57). Source: Young Innovators PDF pages 70–76. */
export const lessons: LessonContent[] = [
  {
    week: 51,
    platform: 'engineering',
    activityLabel: 'Problem-statement builder + categorisation + find the error',
    adaptation: PAPER_TOOLS,
    explain: [
      'Engineers start by observing: watching how people really do things and noticing where they get stuck or annoyed.',
      'A problem statement says who has the problem, what they need, and why. Formula: [User] needs [Need] because [Insight].',
      '"How Might We…" (HMW) turns a complaint into a design question: "The lunch line is slow" → "How might we make waiting in line fair and fun?"',
      'Constraints are the limits you must design within: space, time, cost, the user’s age and abilities, the devices available.',
    ],
    vocab: {
      Observation: 'Watching carefully and writing down what you notice.',
      'Problem Statement': 'A clear sentence describing who has a problem, what they need and why.',
      Constraint: 'A limit your design must work within.',
      Need: 'Something a user really requires.',
      'How Might We (HMW)': 'A question that turns a problem into a design challenge.',
    },
    guided: {
      intro: 'From complaint to design question.',
      steps: [
        'Complaint: "The water fountain line is too slow."',
        'Observe: who waits? When? What do they do while waiting?',
        'Problem statement: "Students at break time need a quicker way to get water because break is only 10 minutes."',
        'HMW: "How might we make waiting in line playful and fair?"',
      ],
    },
    handsOn: {
      intro: 'Problem Statement Workshop: write your problem statement using the formula.',
      activity: {
        type: 'problem-statement',
        title: 'My problem statement',
        prompt: 'Fill in the parts. The tool builds your statement and your How Might We question.',
        examples: [
          'Students in Class 4 need a way to remember their library day because they often forget their books.',
          'Our school gardener needs to know which plants need water because the garden is big and dries out quickly.',
        ],
      },
    },
    challenge: {
      task: 'Choose your flagship problem, interview a classmate or teacher with 5 questions, and finalise your Official Problem Statement.',
      steps: ['Write 5 open questions (start with "how", "what", "when", "tell me about…").', 'Interview one person and note their answers.', 'Update your problem statement with what you learned.'],
      criteria: ['5 interview questions.', 'At least one insight from the interview.', 'Final statement follows the formula.'],
    },
    debug: {
      intro: 'Some problem statements are too broad, or already decide the solution.',
      activity: sort('Fix the statement', 'Sort each problem statement.', ['Good problem statement', 'Too broad', 'Pre-decides the solution'], [
        ['Save the whole world.', 1, 'Too big to design for. Who? What need?'],
        ['Build an app with a big blue button.', 2, 'It names a solution before understanding the problem.'],
        ['Younger students need a way to find their classroom because the corridors look the same.', 0],
        ['Make school better.', 1],
        ['Make a robot that sorts recycling.', 2],
        ['Our class pet’s carers need reminders to feed it because they take turns each week.', 0],
      ]),
    },
    check: quiz([
      q('A good problem statement includes…', ['the user, the need and why', 'only the solution', 'the price'], 0),
      q('A constraint is…', ['a limit your design must work within', 'a type of glue', 'a prize'], 0),
      q('"How might we…" questions help us…', ['open up many possible solutions', 'pick one solution immediately', 'avoid users'], 0),
    ]),
    expected: 'An official problem statement and HMW question backed by a 5-question interview.',
  },
  {
    week: 52,
    platform: 'engineering',
    activityLabel: 'Idea organiser (scoring matrix) + SCAMPER matching + categorisation',
    adaptation: PAPER_TOOLS,
    explain: [
      'Divergent thinking means going wide: lots of ideas, even silly ones. No judging yet!',
      'Convergent thinking means narrowing down: score the ideas and pick the best one.',
      'SCAMPER helps stretch an idea: Substitute, Combine, Adapt, Modify, Put to another use, Eliminate, Reverse.',
      'Feasibility asks: can we really build this with our time, tools and skills? Impact asks: how much will it help the user?',
    ],
    vocab: {
      Ideation: 'The process of coming up with ideas.',
      Brainstorm: 'Quickly sharing many ideas without judging them.',
      Divergent: 'Thinking that spreads out to many possibilities.',
      Feasibility: 'How possible it is to build an idea.',
      Impact: 'How much difference an idea makes.',
      SCAMPER: 'A checklist of seven ways to change an idea.',
    },
    guided: {
      intro: 'SCAMPER on a simple idea: a paper reminder note on the classroom door.',
      steps: [
        'Substitute: a screen instead of paper.',
        'Combine: reminder + a countdown timer.',
        'Adapt: like a bus-stop sign that shows "next".',
        'Eliminate: remove reading, use pictures for younger students.',
        'Reverse: students remind the teacher!',
      ],
    },
    handsOn: {
      intro: 'Crazy Eights: write at least 8 ideas for your problem, then score them.',
      activity: { type: 'idea-organiser', title: 'Idea matrix', prompt: 'Add at least 8 ideas, then score each from 1 to 3 on every criterion. The top idea is highlighted.', minIdeas: 8, criteria: ['Impact for the user', 'Feasibility (we can build it)', 'Creativity'] },
    },
    challenge: {
      task: 'Score your top 3 concepts on Impact vs Effort and choose the single winning concept to build.',
      criteria: ['3 concepts scored.', 'Winner chosen with a reason.', 'One idea from a peer was considered.'],
      activity: match('SCAMPER words', 'Match each SCAMPER letter to an example.', [
        ['Substitute', 'Use a tablet screen instead of a paper sign'],
        ['Combine', 'Merge a timer and a reminder into one tool'],
        ['Adapt', 'Borrow the idea of a bus-stop "next bus" display'],
        ['Modify', 'Make the text bigger and add colour'],
        ['Put to another use', 'Use the reminder tool for the class pet too'],
        ['Eliminate', 'Remove the login step'],
        ['Reverse', 'Students remind the teacher instead'],
      ], 'Letter', 'Example'),
    },
    debug: {
      intro: 'Remove ideas that break real-world constraints.',
      activity: sort('Feasible or not?', 'Our constraints: 4 weeks, Scratch, a classroom tablet, no money.', ['Feasible', 'Breaks a constraint'], [
        ['A Scratch reminder app with pictures', 0],
        ['A titanium robot that costs $10,000', 1, 'No budget.'],
        ['A machine that works only in zero gravity', 1],
        ['A Scratch game that teaches the lunch queue rules', 0],
        ['A satellite that watches the playground', 1],
        ['A printed QR poster that opens our Scratch project', 0],
      ]),
    },
    check: quiz([
      q('Divergent thinking means…', ['generating many ideas', 'choosing one idea', 'stopping early'], 0),
      q('Feasibility asks…', ['can we actually build it?', 'is it popular?', 'is it blue?'], 0),
      q('The E in SCAMPER stands for…', ['Eliminate', 'Explode', 'Email'], 0),
    ]),
    expected: 'At least 8 scored ideas and one chosen winning concept with a reason.',
  },
  {
    week: 53,
    platform: 'engineering',
    activityLabel: 'Wireframe builder + ordering (user flow) + find the error',
    adaptation: PAPER_TOOLS,
    explain: [
      'A blueprint is the plan before you build. For software it lists screens, sprites, variables and what each button does.',
      'A wireframe is a simple sketch of a screen: boxes for buttons, text and pictures. No colours or details yet.',
      'A user flow shows the path a user takes from screen to screen. Every screen needs a way forward and a way back.',
      'MVP (Minimum Viable Product) is the smallest version that solves the core problem. Bonus features wait for Sprint 2.',
    ],
    vocab: {
      Blueprint: 'A detailed plan of what you will build.',
      Wireframe: 'A simple box sketch of a screen’s layout.',
      'User Flow': 'The steps and screens a user moves through.',
      MVP: 'Minimum Viable Product: the simplest version that works.',
      Sprint: 'A short, focused period of building.',
      Specification: 'An exact description of what the product must do.',
    },
    guided: {
      intro: 'Blueprint for a "Plant Watering Reminder".',
      steps: [
        'Variables: moisture (0–100), days since watered.',
        'Loop: every day, moisture − 10; if moisture < 30, show the alert.',
        'Sprites: plant (happy / droopy costumes), watering can button.',
        'Screens: Home → Alert → Watered! → back to Home.',
        'MVP: the alert works. Sprint 2: sounds and a history chart.',
      ],
    },
    handsOn: {
      intro: 'Draw a wireframe for your invention’s main screen.',
      activity: { type: 'wireframe', title: 'Main screen wireframe', prompt: 'Add the parts your screen needs, then drag them into place. Every screen needs a clear way to go back.', parts: ['Title', 'Start button', 'Back button', 'Instructions text', 'Picture / sprite', 'Score or status', 'Help button', 'Settings button'], minParts: 4 },
    },
    challenge: {
      task: 'Write your master blueprint: screens, sprite list, variables and the Sprint 1 MVP scope.',
      criteria: ['Every screen listed.', 'Variables named with their purpose.', 'MVP and Sprint 2 features separated.'],
      activity: { type: 'planner', title: 'Technical blueprint', prompt: 'Plan your invention before coding.', fields: [{ label: 'Screens', hint: 'e.g. Home, Play, Result', long: true }, { label: 'Sprites and assets', hint: 'e.g. plant, button, sound' }, { label: 'Variables', hint: 'e.g. moisture: how wet the soil is' }, { label: 'Sprint 1 (MVP)', hint: 'The core feature that must work', long: true }, { label: 'Sprint 2 (bonus)', hint: 'Nice-to-have features' }] },
    },
    debug: {
      intro: 'Find the dead end in this user flow.',
      activity: bug(
        'Dead end',
        'Which screen traps the user?',
        ['Home: [Start] → Play, [Help] → Help', 'Play: [Pause] → Pause, [Quit] → Home', 'Help: shows instructions (no buttons)', 'Pause: [Resume] → Play'],
        2,
        ['Add a [Back] button on Help that returns to Home', 'Remove the Pause screen', 'Add more instructions to Help'],
        'A screen with no exit traps the user. Every screen needs a way to go back.',
      ),
    },
    check: quiz([
      q('A wireframe is…', ['a simple layout sketch of a screen', 'the finished art', 'a cable'], 0),
      q('MVP means…', ['the simplest version that solves the core problem', 'the most valuable player', 'every feature at once'], 0),
      q('A user flow shows…', ['how the user moves between screens', 'the code colours', 'the file size'], 0),
    ]),
    extension: 'Write block-by-block pseudocode for each button on your wireframe, colour-coded by Scratch block category.',
    expected: 'A main-screen wireframe and a technical blueprint with a clear MVP scope.',
  },
  {
    week: 54,
    platform: 'engineering',
    activityLabel: 'Scratch workspace (prototype v1.0) + task board + smoke-test checklist',
    adaptation: 'Physical invention materials are optional. Kanban boards are the built-in task board.',
    explain: [
      'A prototype is an early working version. It does not need to be pretty: it needs to work.',
      'Use placeholder graphics: a circle can be the player until the movement code works. Art comes later.',
      'Build in small increments: add one feature, test it, then add the next.',
      'A smoke test is a quick check that the whole thing starts and runs without freezing or crashing.',
    ],
    vocab: {
      Prototype: 'An early working version used to test an idea.',
      'Alpha Build': 'The first version that works end to end.',
      Sprint: 'A short, focused period of building.',
      Incremental: 'Building a little at a time, testing as you go.',
      Functional: 'It works and does its job.',
    },
    guided: {
      intro: 'Rapid prototyping with placeholders.',
      steps: [
        'Draw a plain circle sprite as a placeholder.',
        'Code the core mechanic first (e.g. click → change status).',
        'Test after every new script.',
        'Only when it works, move to the next task on your board.',
      ],
    },
    handsOn: {
      intro: 'Sprint 1 task board: move each task from To do → Doing → Done as you build.',
      activity: { type: 'task-board', title: 'Sprint 1 board', prompt: 'Add your own MVP tasks. Keep only one task in Doing at a time.', starterTasks: ['Create placeholder sprites', 'Set up variables', 'Code the green flag reset', 'Code the core interaction', 'Smoke test end to end'] },
    },
    environment: {
      kind: 'scratch',
      starterNote: 'Start from a new project, or import your own .sb3 from earlier weeks.',
      steps: [
        'Add placeholder sprites for each part of your blueprint.',
        'Code "when green flag clicked" to reset every variable and position.',
        'Code the core interaction from your MVP.',
        'Press the green flag several times: does it start the same way every time?',
        'Export a copy as "my-invention-v1.sb3".',
      ],
      expected: 'Version 1.0 of your invention: the core feature works end to end without freezing.',
    },
    challenge: {
      task: 'Build Version 1.0 so that user inputs drive the intended responses end to end.',
      criteria: ['Core feature works.', 'Green flag resets everything.', 'No infinite freeze.'],
    },
    debug: {
      intro: 'Smoke test: tick each check only when it passes.',
      activity: checklist('Smoke test', 'Run each check on your prototype.', [
        'The green flag resets all variables to their starting values.',
        'All sprites go back to their starting positions and costumes.',
        'The core loop runs and responds to input.',
        'Pressing Stop and the green flag again works.',
        'Nothing freezes for more than a second.',
      ]),
    },
    check: quiz([
      q('Placeholder graphics help because…', ['you can test the code before spending time on art', 'they look best', 'Scratch needs them'], 0),
      q('A smoke test checks that…', ['the program starts and runs without crashing', 'there is no smoke', 'the art is finished'], 0),
      q('Building incrementally means…', ['adding and testing one piece at a time', 'building everything then testing once', 'never testing'], 0),
    ]),
    extension: 'Add keyboard debug shortcuts (e.g. press D to jump to the alert state) so testers can reach every state quickly.',
    expected: 'A working Version 1.0 prototype in Scratch, exported as .sb3, with a completed task board and smoke test.',
  },
  {
    week: 55,
    platform: 'engineering',
    activityLabel: 'Feedback log + categorisation (good observation notes) + MCQ',
    adaptation: 'Usability feedback forms are the built-in feedback tool; feedback stays on this device.',
    explain: [
      'User testing means watching a real person use your invention, without helping them.',
      'Stay quiet and observe. Write down where they hesitate, what they click and what surprises them.',
      'Usability is how easy something is to use. Friction is anything that slows the user down or confuses them.',
      'Afterwards, group the feedback: what to fix first, what to fix later, what to keep.',
    ],
    vocab: {
      'User Testing': 'Watching real people use your product to find problems.',
      Usability: 'How easy something is to use.',
      Friction: 'Anything that slows down or confuses a user.',
      Observation: 'Watching and writing down what really happens.',
      Questionnaire: 'A set of questions to collect opinions.',
      Feedback: 'Information about what works and what does not.',
    },
    guided: {
      intro: 'Taking objective notes.',
      steps: [
        'Give the tester one task: "Set a reminder for Friday."',
        'Do not help. Start a timer.',
        'Write facts: "0:45 tapped the picture instead of the button."',
        'Ask afterwards: "What was confusing?"',
      ],
    },
    handsOn: {
      intro: 'Log the feedback from each tester.',
      activity: { type: 'feedback', title: 'User testing log', prompt: 'Record each observation, who it came from, and how serious it is.', sampleFeedback: ['Tester 1 did not notice the small Start button (looked for 20 s).', 'Tester 2 liked the sound when the task was done.', 'Tester 2 could not find the way back to Home.'] },
    },
    challenge: {
      task: 'Review all feedback, highlight the top 3 friction points, and write an engineering fix for each.',
      criteria: ['Top 3 friction points chosen.', 'Each has a concrete fix.', 'Fixes are based on evidence, not opinion.'],
    },
    debug: {
      intro: 'Which testing notes are objective observations?',
      activity: sort('Observation or opinion?', 'Sort each note.', ['Objective observation', 'Opinion or helping'], [
        ['1:10 tester tapped the title instead of Start.', 0],
        ['The tester is bad at games.', 1, 'Judging the tester is not useful.'],
        ['I told them where the button was.', 1, 'Helping hides the real problem.'],
        ['Tester paused 15 seconds on the Settings screen.', 0],
        ['It’s probably fine.', 1],
        ['Tester said "I don’t know what this icon means."', 0],
      ]),
    },
    check: quiz([
      q('During user testing you should…', ['watch without helping', 'explain every button', 'play it for them'], 0),
      q('Friction is…', ['anything that slows or confuses a user', 'a type of sound', 'a sprite'], 0),
      q('Most users missed the small Start button. The root cause is…', ['the button is too small or not noticeable', 'the users are careless', 'the computer'], 0),
    ]),
    extension: 'Run a keyboard-only test: can someone use your invention without a mouse?',
    expected: 'A user testing log with the top 3 friction points and planned fixes.',
  },
  {
    week: 56,
    platform: 'engineering',
    activityLabel: 'Scratch workspace (v2.0) + changelog planner + regression-test checklist',
    explain: [
      'Iteration means improving your design again and again based on evidence.',
      'Refactoring is tidying and improving code without changing what it should do.',
      'Accessibility upgrades: bigger click targets, higher text contrast, sound and visual cues, simpler instructions.',
      'Regression testing checks that your new fix did not break something that used to work.',
    ],
    vocab: {
      Iteration: 'Repeating the build–test–improve cycle.',
      Refactoring: 'Improving code structure without changing its job.',
      'Version 2.0': 'The improved version after feedback.',
      Accessibility: 'Making something usable by everyone.',
      Polish: 'Final small improvements that make it feel finished.',
      Optimization: 'Making something work better or faster.',
    },
    guided: {
      intro: 'From feedback to fix.',
      steps: [
        'Feedback: "I didn’t notice the tiny instructions."',
        'Fix: a large pulsing arrow pointing to Start, plus a cheerful sound when pressed.',
        'Write it in the changelog: "V2: replaced small text with pulsing arrow."',
        'Re-test: does Start still work? Do the other screens still work?',
      ],
    },
    handsOn: {
      intro: 'V1 → V2 changelog: plan each fix before you code it.',
      activity: { type: 'planner', title: 'V1 → V2 changelog', prompt: 'One line per change.', fields: [{ label: 'Fix 1', hint: 'Problem → change' }, { label: 'Fix 2', hint: 'Problem → change' }, { label: 'Fix 3', hint: 'Problem → change' }, { label: 'Accessibility upgrade', hint: 'e.g. bigger buttons, higher contrast' }] },
    },
    environment: {
      kind: 'scratch',
      starterNote: 'Import your "my-invention-v1.sb3" from last week to continue.',
      steps: [
        'Import your Version 1.0 project.',
        'Make each fix from your changelog, testing after each one.',
        'Add at least one accessibility upgrade.',
        'Run the regression checklist.',
        'Export as "my-invention-v2.sb3".',
      ],
      expected: 'Version 2.0: every top friction point fixed, with no broken V1 features.',
    },
    challenge: {
      task: 'Build, test and polish Version 2.0, checking that every major friction point from user testing is fixed.',
      criteria: ['All 3 top fixes made.', 'At least one accessibility upgrade.', 'Regression checklist passed.'],
    },
    debug: {
      intro: 'Regression testing: did a fix break something?',
      activity: checklist('Regression test', 'Re-check every V1 feature after your changes.', [
        'Green flag still resets everything.',
        'The core feature still works.',
        'Every screen still has a way back.',
        'Old keyboard controls still work.',
        'New fixes work as planned.',
      ]),
    },
    check: quiz([
      q('Regression testing checks…', ['that new changes did not break old features', 'only the new feature', 'the colours'], 0),
      q('Which is an accessibility upgrade?', ['Higher-contrast text', 'Smaller buttons', 'Removing sound cues'], 0),
      q('Refactoring means…', ['improving code without changing what it does', 'deleting the project', 'starting again'], 0),
    ]),
    extension: 'Add a high-contrast mode toggle (a variable that switches costumes and backdrop to bold, clear colours).',
    expected: 'Version 2.0 exported as .sb3, with a changelog and a passed regression test.',
  },
  {
    week: 57,
    platform: 'engineering',
    activityLabel: 'Ordering (design journey) + pitch planner + feedback',
    overrides: {
      nextWeek: 'You have mastered design engineering! In Module 8, you take your first steps in text-based Python, drawing with code in Google Colab.',
    },
    explain: [
      'An innovation review is where you present your invention and defend your design decisions with evidence.',
      'Tell the whole journey: problem → ideas → prototype → testing → improvements.',
      'Compare your benchmark (what you wanted to achieve) with what testing showed.',
      'Talking honestly about a failure and how you fixed it shows strong engineering.',
    ],
    vocab: {
      'Innovation Review': 'A presentation where inventions are shown and questioned.',
      Defense: 'Explaining and justifying your design decisions.',
      Benchmark: 'A target you measure your results against.',
      Pitch: 'A short, persuasive presentation of an idea.',
      'Engineering Journey': 'The full story of how your invention was designed and improved.',
    },
    guided: {
      intro: 'An exemplary defense.',
      steps: [
        '"Our users were Class 2 students who forgot library day."',
        '"Testing showed 2 of 3 testers missed the Start button."',
        '"We made it 3× bigger and added a sound. In V2 all 3 testers found it."',
        '"Next we would add reminders for PE kit."',
      ],
    },
    handsOn: {
      intro: 'Put the engineering journey in the right order.',
      activity: order('Engineering journey', 'Drag the stages of the design process into order.', [
        'Observe and define the problem',
        'Imagine many solutions',
        'Plan the prototype (blueprint)',
        'Build Version 1.0',
        'Test with users',
        'Iterate to Version 2.0',
        'Present and defend',
      ]),
    },
    challenge: {
      task: 'Deliver your invention defense, answer questions, and complete a written engineering reflection.',
      criteria: ['Journey explained in order.', 'Evidence from testing used.', 'One failure and its fix described honestly.'],
      activity: { type: 'planner', title: 'Defense plan and reflection', prompt: 'Plan your pitch, then reflect afterwards.', fields: [{ label: 'Problem and user', hint: 'Who and what' }, { label: 'Benchmark', hint: 'What did you want to achieve?' }, { label: 'Test evidence', hint: 'What did testing show, V1 vs V2?', long: true }, { label: 'A failure and how we fixed it', hint: 'Be honest!', long: true }, { label: 'Reflection', hint: 'What would you do next?', long: true }] },
    },
    debug: {
      intro: 'Live demo recovery: something glitches during your demo. Collect peer feedback afterwards.',
      activity: { type: 'feedback', title: 'Review feedback', prompt: 'Record questions and feedback from evaluators and how you answered them.', sampleFeedback: ['Q: What happens if two people use it at once? A: In V2 only one user at a time; V3 idea.', 'Glitch: score did not reset. I explained the green-flag reset bug and showed the fix.'] },
    },
    check: quiz([
      q('A benchmark is…', ['a target to measure results against', 'a bench', 'a type of sprite'], 0),
      q('Talking about a failure in your defense…', ['shows good engineering if you explain the fix', 'should always be avoided', 'loses all points'], 0),
      q('Which comes first in the design process?', ['Observe and define the problem', 'Present', 'Iterate'], 0),
    ]),
    extension: 'Draw a patent-style diagram that labels every key part of your invention.',
    expected: 'A delivered invention defense and a written engineering reflection.',
  },
];

