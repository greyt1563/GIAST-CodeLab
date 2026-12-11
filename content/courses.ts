/**
 * Course and module descriptions for GIAST CodeLab.
 * Source: the two GIAST curriculum PDFs (module overview pages), with the
 * GIAST-approved platform changes applied (Scratch 3.0 instead of ScratchJr in
 * Logic Bloom Weeks 7–12; no Python before Young Innovators Week 58).
 */
import type { CourseId, ModuleMonth } from '../src/courses/types';

export interface ModuleMeta {
  number: number;
  slug: string;
  name: string;
  theme: string;
  description: string;
  goals: string[];
  milestone: string;
  weekStart: number;
  weekEnd: number;
  sourcePage: number;
  /** Set when the module description was changed from the PDF wording because of an approved change. */
  approvedChange?: string;
  /** The name printed in the source PDF, when CodeLab shows a clearer name (the slug and URLs keep the old name). */
  pdfName?: string;
  /** Foundation Program: months inside the grade. */
  months?: ModuleMonth[];
}

export interface CourseMeta {
  id: CourseId;
  name: string;
  tagline: string;
  age: string;
  durationWeeks: number;
  description: string;
  outcomes: string[];
  colour: 'bloom' | 'innovators' | 'foundation' | 'advanced';
  sourcePdf: string;
  unitLabel?: 'Module' | 'Grade';
  facts?: string[];
  /** "Pick this if…" lines for course cards, grounded in the curriculum. */
  pickThis: string[];
  /** How this course differs from the course nearest to it. */
  difference?: string;
  modules: ModuleMeta[];
}

export const LOGIC_BLOOM: CourseMeta = {
  id: 'logic-bloom',
  name: 'Logic Bloom',
  tagline: 'Think. Code. Create. Solve. Grow.',
  age: 'Age 7',
  durationWeeks: 39,
  description:
    'A 39-week creative computing course for 7-year-olds. Children start with unplugged logic games and arrow grids, then build stories, games, art and music in Scratch, explore how technology works, and finish with a project of their own.',
  outcomes: [
    'Give clear, step-by-step instructions (algorithms) and fix them when they go wrong.',
    'Spot and continue patterns, and use repeat loops.',
    'Build animated stories and games in Scratch with events, costumes, sounds and scores.',
    'Use code to make art and music.',
    'Understand hardware, software, data and everyday AI, and stay safe online.',
    'Plan, build, test and share an original project.',
  ],
  colour: 'bloom',
  sourcePdf: 'Logic_Bloom_Curriculum_GIAST.pdf',
  pickThis: [
    'Pick this if you are about 7 and new to computers.',
    'You will learn by playing logic games and arrow puzzles, then make stories, games, art and music with Scratch blocks. No typing of code.',
  ],
  modules: [
    {
      number: 1,
      slug: 'code-explorers',
      name: 'Code Explorers',
      theme: 'Discover How Computers Follow Instructions',
      description: 'Foundational computational thinking: precise sequencing, directions, pattern recognition and unplugged algorithmic reasoning, practised with on-screen grids and puzzles.',
      goals: ['Follow and write step-by-step instructions.', 'Use direction arrows to plan a path.', 'Find and fix mistakes in a sequence.', 'Spot repeating patterns.'],
      milestone: 'The First Code Quest: Unplugged Treasure Hunt & Algorithm Map',
      weekStart: 1,
      weekEnd: 6,
      sourcePage: 8,
    },
    {
      number: 2,
      slug: 'digital-storytellers',
      name: 'Digital Storytellers',
      theme: 'Make Ideas Move and Communicate',
      description: 'Visual block programming in Scratch 3.0: multi-scene stories, sprite animation, event-driven interactions and sound dialogue.',
      goals: ['Snap blocks into scripts that start with an event.', 'Animate sprites with motion and costumes.', 'Change scenes (backdrops) to tell a story.', 'Add speech and sounds.'],
      milestone: 'Story Creator Showcase: Personalised 3-Scene Interactive Animated Story',
      weekStart: 7,
      weekEnd: 12,
      sourcePage: 15,
      approvedChange: 'The PDF lists ScratchJr for this module. GIAST approved Scratch 3.0 from Week 7, so ScratchJr is not used.',
    },
    {
      number: 3,
      slug: 'game-makers',
      name: 'Game Makers',
      theme: 'Build Playful Experiences Using Code',
      description: 'Scratch games: coordinates, keyboard events, costumes, repeat loops, if-touching conditions and scores.',
      goals: ['Move sprites with the keyboard.', 'Use x and y coordinates.', 'Use repeat and forever loops.', 'Use if-touching to make game rules.', 'Keep score with a variable.'],
      milestone: 'Mini Game Festival: Original Scratch Coin-Catcher & Maze Adventure',
      weekStart: 13,
      weekEnd: 19,
      sourcePage: 22,
    },
    {
      number: 4,
      slug: 'creative-studio',
      name: 'Creative Computing Studio',
      theme: 'Connect Coding with Art, Music, Math & Imagination',
      description: 'Digital art with the Scratch Pen, geometric patterns, musical rhythms, interactive greeting cards and quiz games.',
      goals: ['Draw shapes and spirals with the pen.', 'Use angles to make polygons.', 'Make rhythms with the Music extension.', 'Build an interactive card and a quiz.'],
      milestone: 'Creative Computing Festival: Multi-Media Interactive Art & Music Card',
      weekStart: 20,
      weekEnd: 25,
      sourcePage: 30,
    },
    {
      number: 5,
      slug: 'tech-explorers',
      name: 'Tech Explorers',
      theme: 'Discover How Computing Connects to the Real World',
      description: 'Hardware and software, sorting data, pictographs and bar charts, everyday AI, cyber safety and technology for good.',
      goals: ['Name computer parts and what they do.', 'Sort and count data, and read charts.', 'Explain what everyday AI does.', 'Keep personal information safe.', 'Design an idea that helps others.'],
      milestone: 'Tech for Good Initiative: Community Innovation Concept Poster',
      weekStart: 26,
      weekEnd: 31,
      sourcePage: 37,
    },
    {
      number: 6,
      slug: 'young-creators',
      name: 'Young Creators Showcase',
      theme: 'Use What You Have Learned to Create Something of Your Own',
      description: 'The full project cycle: choosing an idea, planning, building, testing with friends, improving and showing it at the family showcase.',
      goals: ['Choose and plan an original project.', 'Build it step by step.', 'Test and debug with a partner.', 'Improve it and present it.'],
      milestone: 'Logic Bloom Grand Showcase & Certificate Celebration',
      weekStart: 32,
      weekEnd: 39,
      sourcePage: 44,
    },
  ],
};

export const YOUNG_INNOVATORS: CourseMeta = {
  id: 'young-innovators',
  name: 'Young Innovators',
  tagline: 'Imagine. Experiment. Build. Improve. Share.',
  age: 'Ages 8–9',
  durationWeeks: 69,
  description:
    'A 69-week course for 8–9 year olds. Students design games, interactive stories, digital art, simulations and inventions in Scratch, learn how AI works and how to use it responsibly, practise the engineering design process, take their first steps in Python, and finish with an independent capstone.',
  outcomes: [
    'Break problems into algorithms, and use state, nested loops and events.',
    'Design, code, balance and playtest complete games.',
    'Use polygon geometry, angles and pen art to create generative designs.',
    'Build and question simulations of natural systems, and tell stories with data.',
    'Explain how AI learns, where bias comes from, and how to protect privacy.',
    'Use the engineering design process: define, ideate, prototype, test, iterate.',
    'Write simple Python programs with loops, functions and parameters.',
  ],
  colour: 'innovators',
  sourcePdf: 'Young_Innovators_Curriculum_GIAST.pdf',
  pickThis: [
    'Pick this if you are 8 or 9 and like making things with Scratch blocks.',
    'You will design games, digital art, simulations and inventions, learn how AI works, and try your first typed Python near the end (Weeks 58–63).',
  ],
  difference:
    'Young Innovators is mostly Scratch (block coding) with a short Python taster at the end. The Foundation Program is for older children (10–12) and teaches typed Python from the very first coding lesson.',
  modules: [
    {
      number: 1,
      slug: 'innovator-orientation',
      name: 'Innovator Orientation',
      theme: 'Computational Thinking, Logic & Problem Decomposition',
      description: 'Diagnostic logic puzzles, precise algorithms, decomposition, pattern abstraction and systematic testing.',
      goals: ['Write precise algorithms.', 'Solve multi-step logic puzzles.', 'Decompose big problems.', 'Test systematically.'],
      milestone: 'Flawed Solution Diagnosis & Personal Innovation Blueprint',
      weekStart: 1,
      weekEnd: 6,
      sourcePage: 13,
    },
    {
      number: 2,
      slug: 'scratch-studio',
      name: 'Scratch Creative Studio',
      theme: 'Event Coordination, Variables & State Machines',
      description: 'Intermediate Scratch 3.0: broadcasts, frame animation, nested loops, multi-branch conditionals, variables, clones and step-by-step bug isolation.',
      goals: ['Coordinate sprites with broadcasts.', 'Use nested loops and if/else.', 'Track values with variables.', 'Create clones.'],
      milestone: 'Original Interactive Experience Prototype with Game State',
      weekStart: 7,
      weekEnd: 16,
      sourcePage: 20,
    },
    {
      number: 3,
      slug: 'game-design',
      name: 'Game Design & Interactive Systems',
      theme: 'Mechanics, Economies, Physics & Playtesting',
      description: 'Game design: boundaries, hazards and collisions, token economies, timers, randomness, HUD design and playtesting.',
      goals: ['Design game mechanics and rules.', 'Program simple physics.', 'Balance difficulty with timers and randomness.', 'Playtest and improve.'],
      milestone: 'Playable Mini-Game Arcade Release & Playtest Log',
      weekStart: 17,
      weekEnd: 25,
      sourcePage: 31,
    },
    {
      number: 4,
      slug: 'digital-art',
      name: 'Digital Art, Math & Generative Design',
      theme: 'Procedural Geometry, Tessellations & Scratch Pen Art',
      description: 'Coordinate layouts, polygon angles, tessellations, turtle-style pen art, algorithmic mandalas, interactive generative pieces and rhythm engines, all in Scratch.',
      goals: ['Use exterior angles to draw polygons.', 'Create symmetry and tessellations.', 'Make generative art with loops and randomness.', 'Combine art and music.'],
      milestone: 'Generative Digital Art Exhibition & Portfolio Collection',
      weekStart: 26,
      weekEnd: 34,
      sourcePage: 41,
      approvedChange: 'The PDF uses Python Turtle in Weeks 29–30. GIAST approved Scratch Pen instead; Python starts in Week 58.',
    },
    {
      number: 5,
      slug: 'simulations',
      name: 'Simulations, Science & Systems',
      theme: 'Modelling Natural Phenomena & Data Visualisations',
      description: 'Computational models of ecosystems, weather, orbits and gravity, single-variable experiments, datasets and charts.',
      goals: ['Explain what a model and its assumptions are.', 'Change parameters and observe results.', 'Run fair experiments.', 'Tell a story with data.'],
      milestone: 'Interactive Science Simulation & Analytical Data Story',
      weekStart: 35,
      weekEnd: 43,
      sourcePage: 51,
    },
    {
      number: 6,
      slug: 'ai-literacy',
      name: 'AI Literacy & Responsible Computing',
      theme: 'Machine Learning Concepts, Data Bias & Digital Ethics',
      description: 'How AI learns from examples, why training data matters, checking AI output, privacy, attribution and technology for good. All practice uses built-in examples; no external AI service is used.',
      goals: ['Tell rule-based programs from machine learning.', 'Explain bias in training data.', 'Fact-check computer-generated text.', 'Protect personal information.', 'Credit creators and give kind feedback.'],
      milestone: 'Responsible AI & Technology for Good Community Project',
      weekStart: 44,
      weekEnd: 50,
      sourcePage: 61,
    },
    {
      number: 7,
      slug: 'design-engineering',
      name: 'Invention & Design Engineering',
      theme: 'Human-Centred Design, Blueprints & Rapid Iteration',
      description: 'The engineering design process: observing users, problem statements, ideation, blueprints, Version 1 prototypes, user testing and Version 2 improvements.',
      goals: ['Write a clear problem statement.', 'Generate and score many ideas.', 'Plan with wireframes.', 'Build, test with users and iterate.'],
      milestone: 'Invention Prototype v2 with User Testing Audit Sheet',
      weekStart: 51,
      weekEnd: 57,
      sourcePage: 69,
    },
    {
      number: 8,
      slug: 'visual-python',
      name: 'Visual Python & Creative Programming',
      theme: 'Text-Based Programming with Python Turtle & Parameters',
      description: 'A gentle bridge to typed code in the built-in Python Lab (real Python running in the browser): Python syntax, turtle drawing commands, loops, functions, parameters and fixing typos.',
      goals: ['Type and run Python turtle commands.', 'Draw polygons with loops.', 'Write functions with def.', 'Use parameters to change size and shape.'],
      milestone: 'Algorithmic Python Turtle Artwork & Code Explanation',
      weekStart: 58,
      weekEnd: 63,
      sourcePage: 77,
      approvedChange: 'Python runs in GIAST CodeLab\'s in-browser Python Lab (Pyodide, with a browser turtle module), not IDLE, Trinket or Replit. The Colab notebooks remain available as an optional download.',
    },
    {
      number: 9,
      slug: 'capstone-showcase',
      name: 'Independent Capstone & Showcase',
      theme: 'Project Scoping, Engineering & Defense',
      description: 'An independent capstone: proposal, blueprint, sprint-based building, peer testing and triage, polish, rehearsal and the family showcase.',
      goals: ['Scope a 6-week project.', 'Plan sprints and assets.', 'Build, test and polish.', 'Present and defend your work.'],
      milestone: 'Young Innovators Grand Capstone Showcase & Certificate',
      weekStart: 64,
      weekEnd: 69,
      sourcePage: 84,
    },
  ],
};

/**
 * GIAST Foundation Program (ages 10–12). Source: Foundation_Program_Presentation.pdf
 * (pages 1–8 overview, grade pages 8/25/42/59, weekly slides 9–75).
 * The PDF names the grades; month names are GIAST CodeLab labels drawn from the
 * PDF's own wording (e.g. "Month 1: How Computers Think" on page 90,
 * "Consolidation Month (Month 7)" on page 82, "Month 11's 'math meets code' theme"
 * on page 67, "Debugging and refinement (Month 15)" on page 82).
 */
export const FOUNDATION: CourseMeta = {
  id: 'foundation',
  name: 'Foundation Program',
  tagline: 'Building Future Innovators Through Coding, AI & Computational Thinking',
  age: 'Ages 10–12',
  durationWeeks: 64,
  description:
    'A 16-month, 64-session Python course for 10–12 year olds with no coding experience. Every child starts from “what is a computer?”, then writes real Python: variables, decisions, loops, strings, functions, object-oriented programming, math formulas in code, graphical apps, games and capstone tools, building a portfolio of working programs.',
  outcomes: [
    'Understands how computers work: input, process, output, and how information is stored in binary.',
    'Writes real, working Python programs, from print statements to full applications with logic and functions.',
    'Confidently uses variables, data types, loops, conditionals and functions.',
    'Applies object-oriented programming (OOP) to organise code the professional way.',
    'Knows the developer tools professionals use: VS Code, Git & GitHub, and Python modules/pip.',
    'Builds graphical programs with windows and buttons in the Tkinter style.',
    'Designs and builds a personal portfolio of real projects: calculators, games, converters and utilities.',
  ],
  colour: 'foundation',
  sourcePdf: 'Foundation_Program_Presentation.pdf',
  unitLabel: 'Grade',
  facts: ['16 months', '64 weekly sessions', '2-hour live class each week', 'Python', 'No coding experience needed'],
  pickThis: [
    'Pick this if you are 10 to 12 and have not written code before.',
    'You will start with how computers work, then type real Python step by step: variables, decisions, loops, functions, classes, app windows and games.',
  ],
  difference:
    'The Foundation Program teaches typed Python from Week 5 and does not use Scratch. If you are 8 or 9, or want to build with Scratch blocks first, Young Innovators is the better start.',
  modules: [
    {
      number: 1,
      slug: 'grade-1-digital-explorer',
      name: 'Digital Explorer + Math Thinking',
      theme: 'How computers work, and your very first lines of Python',
      description:
        'Your child learns how computers actually work and writes their very first lines of Python, building confidence before any hard coding begins: hardware and software, binary, languages, print(), variables, input(), data types, collections, math operators, errors and decisions.',
      goals: ['Explain input → process → output and binary.', 'Write and run Python with print() and input().', 'Use data types, lists, tuples, sets and dictionaries.', 'Calculate with operators and make decisions with if/elif/else.'],
      milestone: 'Week 16 Mini Project: Math Problem Solver',
      weekStart: 1,
      weekEnd: 16,
      sourcePage: 8,
      months: [
        { number: 1, name: 'How computers think', weekStart: 1, weekEnd: 4 },
        { number: 2, name: 'First Python programs', weekStart: 5, weekEnd: 8 },
        { number: 3, name: 'Collections and math operators', weekStart: 9, weekEnd: 12 },
        { number: 4, name: 'Errors, conditions and decisions', weekStart: 13, weekEnd: 16 },
      ],
    },
    {
      number: 2,
      slug: 'grade-2-logic-builder',
      name: 'Logic Builder + Applied Math',
      theme: 'Turning coding basics into real, working apps',
      description:
        'Students turn coding basics into real, working apps, strengthening problem-solving and building projects they can proudly show off: loops, strings, functions, a consolidation month with a mock assessment, then four mini projects.',
      goals: ['Write and trace for and while loops.', 'Slice and transform text with string methods.', 'Define functions with arguments and return values.', 'Build menu-driven apps: calculator, ticket booking, weather planner, to-do list.'],
      milestone: 'Month 8 mini projects: Calculator, Movie Tickets, Weather Planner, To-Do List',
      weekStart: 17,
      weekEnd: 32,
      sourcePage: 25,
      months: [
        { number: 5, name: 'Loops and strings', weekStart: 17, weekEnd: 20 },
        { number: 6, name: 'Functions', weekStart: 21, weekEnd: 24 },
        { number: 7, name: 'Consolidation month', weekStart: 25, weekEnd: 28 },
        { number: 8, name: 'Mini projects', weekStart: 29, weekEnd: 32 },
      ],
    },
    {
      number: 3,
      slug: 'grade-3-python-beginner',
      name: 'Developer Tools, OOP + Math Logic',
      pdfName: 'Python Beginner + Math Logic',
      theme: 'Real developer tools and object-oriented thinking',
      description:
        'Students step up to real developer tools and object-oriented thinking, the foundation professional programmers use every day: VS Code, modules and pip, Git and GitHub, classes and objects, an OOP quiz project, and math formulas turned into calculators and converters.',
      goals: ['Work with .py files, modules and version control.', 'Design classes with attributes and methods.', 'Turn math formulas into reusable functions.', 'Refine, document and present projects.'],
      milestone: 'Week 48 Grade 3 Showcase',
      weekStart: 33,
      weekEnd: 48,
      sourcePage: 42,
      months: [
        { number: 9, name: 'Developer tools and OOP', weekStart: 33, weekEnd: 36 },
        { number: 10, name: 'The OOP quiz project', weekStart: 37, weekEnd: 40 },
        { number: 11, name: 'Math meets code', weekStart: 41, weekEnd: 44 },
        { number: 12, name: 'Converters and the Grade 3 showcase', weekStart: 45, weekEnd: 48 },
      ],
    },
    {
      number: 4,
      slug: 'grade-4-python-builder',
      name: 'Python Builder + Creative Coding',
      theme: 'Graphics, games and useful tools',
      description:
        'The grand finale: students create graphics, games and useful tools with buttons and windows, ending the program as confident young builders. GUIs, a Snake game, a clock and timer, ASCII art, charts, an extended project, debugging, and four capstone tools.',
      goals: ['Build windows with labels, entries, buttons and events.', 'Animate a canvas game with keys and a game loop.', 'Plan, build, debug and present an extended project.', 'Build and present four capstone utilities.'],
      milestone: 'Week 64 Final Showcase and capstone portfolio',
      weekStart: 49,
      weekEnd: 64,
      sourcePage: 59,
      approvedChange:
        'Real Tkinter, Pillow and requests need a desktop computer. GIAST CodeLab teaches the same ideas in the browser: a Tkinter-style “CodeLab Browser GUI” in Python Lab, and local browser tools for the image and file capstones. Nothing is uploaded.',
      months: [
        { number: 13, name: 'GUIs with Tkinter', weekStart: 49, weekEnd: 52 },
        { number: 14, name: 'Games, time and creative coding', weekStart: 53, weekEnd: 56 },
        { number: 15, name: 'Extended project and debugging', weekStart: 57, weekEnd: 60 },
        { number: 16, name: 'Capstone projects', weekStart: 61, weekEnd: 64 },
      ],
    },
  ],
};

/**
 * GIAST NextGen Coders Lab, Advanced Program (ages 13–14).
 * Source: "GIAST NextGen Coders Lab Advanced Program Age 13 -14.pdf" (124 pages):
 * pages 1–7 overview, module divider pages 8/33/58/83, weekly slides 9–107,
 * programme-level pages 108–124. Module and month names are the PDF's own.
 */
export const ADVANCED: CourseMeta = {
  id: 'advanced',
  name: 'NextGen Coders Lab',
  tagline: 'Python → Web → Apps → AI',
  age: 'Ages 13–14',
  durationWeeks: 96,
  description:
    'A structured, project-based programme that takes learners beyond introductory programming into software development, web development, application building, data analysis, machine learning, responsible AI and independent capstone innovation.',
  outcomes: [
    'Write structured Python programs with functions, modules and packages, and work with files and structured data.',
    'Use core data structures effectively, understand searching and sorting algorithms, and debug and improve programs.',
    'Use Git and GitHub, build responsive websites, and write JavaScript that manipulates the DOM.',
    'Consume APIs, work with JSON and build functional web applications using basic UI/UX principles.',
    'Understand data analysis and AI/machine-learning fundamentals, and train and evaluate beginner-level models.',
    'Integrate AI into applications responsibly, build a substantial capstone, and present and explain technical projects.',
  ],
  colour: 'advanced',
  sourcePdf: 'GIAST NextGen Coders Lab Advanced Program Age 13 -14.pdf',
  facts: ['Advanced Program', '24 months', '4 modules × 6 months', '96 weekly sessions', 'Python → Web → Apps → AI', 'Foundation-level Python expected'],
  pickThis: [
    'Pick this if you are 13 or 14 and already know Python basics (variables, loops and functions, as in the Foundation Program).',
    'You will build bigger Python programs, websites and apps, then work with data and machine learning and finish with a capstone project.',
  ],
  modules: [
    {
      number: 1,
      slug: 'module-1-python-problem-solving',
      name: 'Python & Problem Solving',
      theme: 'Advanced Python & Problem Solving',
      description:
        'Students move beyond basic Python into reusable code, data structures, algorithms, debugging and real software problem solving: functions, modules, files, CSV/JSON, exceptions, searching, sorting, recursion, testing and Git basics.',
      goals: [
        'Design reusable functions and organise code into modules and packages.',
        'Model and process data with lists, dictionaries, sets, files, CSV and JSON.',
        'Handle errors and validate input so programs do not crash.',
        'Implement, trace and compare searching and sorting algorithms using Big-O intuition.',
        'Test, debug, document and version a multi-module project.',
      ],
      milestone: 'Week 23 Module 1 Showcase: a modular Python application (and the Week 24 Module 1 Assessment)',
      weekStart: 1,
      weekEnd: 24,
      sourcePage: 8,
      months: [
        { number: 1, name: 'Advanced Python Foundations', weekStart: 1, weekEnd: 4 },
        { number: 2, name: 'Data Structures & Data Processing', weekStart: 5, weekEnd: 8 },
        { number: 3, name: 'Files, Exceptions & Practical Python', weekStart: 9, weekEnd: 12 },
        { number: 4, name: 'Algorithms & Searching', weekStart: 13, weekEnd: 16 },
        { number: 5, name: 'Sorting & Problem Solving', weekStart: 17, weekEnd: 20 },
        { number: 6, name: 'Python Software Projects', weekStart: 21, weekEnd: 24 },
      ],
    },
    {
      number: 2,
      slug: 'module-2-web-interactive-systems',
      name: 'Web & Interactive Systems',
      theme: 'Web Development & Interactive Systems',
      description:
        'Students learn how the web works and build responsive, interactive websites that fetch and display data from APIs: semantic HTML, forms, CSS, Flexbox and Grid, JavaScript, the DOM, events, localStorage, JSON, async code, fetch, ES modules and Git/GitHub.',
      goals: [
        'Build semantic, accessible HTML pages and validated forms.',
        'Style responsive layouts with CSS, Flexbox, Grid and media queries.',
        'Write JavaScript with functions, arrays and objects, and change the page through the DOM and events.',
        'Fetch JSON from APIs with async/await and show loading, empty and error states.',
        'Structure a front-end project into modules and publish it with Git and GitHub.',
      ],
      milestone: 'Week 47 Front-End Capstone: an API-powered interactive website (and the Week 48 Module 2 Assessment)',
      weekStart: 25,
      weekEnd: 48,
      sourcePage: 33,
      approvedChange:
        'CodeLab runs every web lesson in its sandboxed Web Lab. Live public APIs are replaced by CodeLab’s clearly labelled mock API (sample data, no internet access), and publishing to GitHub Pages is described for students to do with an adult.',
      months: [
        { number: 7, name: 'HTML & Web Structure', weekStart: 25, weekEnd: 28 },
        { number: 8, name: 'CSS & Responsive Design', weekStart: 29, weekEnd: 32 },
        { number: 9, name: 'JavaScript Programming', weekStart: 33, weekEnd: 36 },
        { number: 10, name: 'DOM & Interactive Web', weekStart: 37, weekEnd: 40 },
        { number: 11, name: 'APIs, JSON & Fetch', weekStart: 41, weekEnd: 44 },
        { number: 12, name: 'Front-End Web Project', weekStart: 45, weekEnd: 48 },
      ],
    },
    {
      number: 3,
      slug: 'module-3-apps-product-thinking',
      name: 'Apps & Product Thinking',
      theme: 'App Development & Product Thinking',
      description:
        'Students think like product builders: they plan users and flows, manage application state and build functional web applications with data and APIs: product briefs, architecture, state and render, UI/UX, wireframes, validation, CRUD, persistence, REST APIs, security basics and testing.',
      goals: [
        'Turn an idea into a problem statement, user and MVP feature list.',
        'Design layered architecture and manage state with render functions.',
        'Apply UI/UX principles, user flows and wireframes before coding.',
        'Implement CRUD, persistence, search, sorting and pagination.',
        'Use REST APIs, understand authentication and security basics, and test before shipping.',
      ],
      milestone: 'Weeks 70–71 Product Sprints: a multi-feature web application (and the Week 72 Module 3 Assessment & Product Showcase)',
      weekStart: 49,
      weekEnd: 72,
      sourcePage: 58,
      approvedChange:
        'Flask needs Python on a computer, so CodeLab teaches the server side as plain Python in Python Lab and lets front-ends talk to a clearly labelled simulated server inside the Web Lab sandbox. Real hosting is described, not performed.',
      months: [
        { number: 13, name: 'App Architecture & Product Thinking', weekStart: 49, weekEnd: 52 },
        { number: 14, name: 'UI/UX & User Flows', weekStart: 53, weekEnd: 56 },
        { number: 15, name: 'Forms, Validation & Application State', weekStart: 57, weekEnd: 60 },
        { number: 16, name: 'CRUD & Data Persistence', weekStart: 61, weekEnd: 64 },
        { number: 17, name: 'REST APIs & Integration', weekStart: 65, weekEnd: 68 },
        { number: 18, name: 'Functional Product Project', weekStart: 69, weekEnd: 72 },
      ],
    },
    {
      number: 4,
      slug: 'module-4-ai-capstone-innovation',
      name: 'AI & Capstone Innovation',
      theme: 'AI & Capstone Innovation Project',
      description:
        'Students explore AI and data, train and evaluate beginner-level machine-learning models, learn to use AI responsibly, and finish with an independent, student-driven AI capstone presented at Demo Day.',
      goals: [
        'Explain AI, machine learning and deep learning, and structure data as features and labels.',
        'Clean, explore and visualise data and tell an evidence-based data story.',
        'Train, evaluate and improve k-NN, clustering, classification and regression models honestly.',
        'Identify bias, privacy and fairness risks and apply a responsible-AI checklist.',
        'Plan, build, test, document and present an AI-based capstone product.',
      ],
      milestone: 'Weeks 91–96 AI Capstone (12 stages) and Demo Day',
      weekStart: 73,
      weekEnd: 96,
      sourcePage: 83,
      approvedChange:
        'pandas, matplotlib and scikit-learn are not available in CodeLab’s in-browser Python. Lessons do the same work with the Python standard library on clearly labelled sample datasets (real models, trained and tested in your browser), and show the matching library code for Colab or Jupyter. No hosted AI service or API key is used.',
      months: [
        { number: 19, name: 'AI Fundamentals & Data Thinking', weekStart: 73, weekEnd: 76 },
        { number: 20, name: 'Python for Data Analysis', weekStart: 77, weekEnd: 80 },
        { number: 21, name: 'Machine Learning Foundations', weekStart: 81, weekEnd: 84 },
        { number: 22, name: 'Classification, Regression & Evaluation', weekStart: 85, weekEnd: 88 },
        { number: 23, name: 'AI Application Development', weekStart: 89, weekEnd: 92 },
        { number: 24, name: 'Capstone Innovation Project', weekStart: 93, weekEnd: 96 },
      ],
    },
  ],
};

export const COURSE_META: CourseMeta[] = [LOGIC_BLOOM, YOUNG_INNOVATORS, FOUNDATION, ADVANCED];
