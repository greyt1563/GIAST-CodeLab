import type { LessonContent } from '../../src/courses/types';
import { bug, match, mc, q, quiz, sort, tf } from '../helpers';

/** Logic Bloom Module 5: Tech Explorers (Weeks 26–31). Source: Logic Bloom PDF pages 38–43. */
export const lessons: LessonContent[] = [
  {
    week: 26,
    platform: 'tech-explorers',
    activityLabel: 'Interactive diagram (matching) + categorisation',
    adaptation: 'Real computer parts are replaced by an on-screen diagram and sorting activities.',
    explain: [
      'Every computer does four jobs: Input (taking in information), Processing (thinking it through), Storage (remembering) and Output (showing the result).',
      'Hardware is the parts you can touch, like the keyboard and screen. Software is the instructions (code) that tell the hardware what to do.',
      'The screen is NOT the brain! The brain is the processor (CPU), a small chip inside.',
    ],
    vocab: {
      Hardware: 'Computer parts you can touch.',
      Software: 'Programs and code that tell the hardware what to do.',
      Input: 'Information going into the computer (keyboard, mouse, camera).',
      Output: 'Information coming out (screen, speaker, printer).',
      'Processor (CPU)': 'The chip that follows instructions: the computer’s brain.',
      Memory: 'Where the computer keeps things it is working on.',
    },
    guided: {
      intro: 'The Human Computer: four friends act as the parts of a computer.',
      steps: [
        'The Mouse friend (Input) says: "Someone clicked!"',
        'The Brain friend (CPU) decides: "That means open the game."',
        'The Backpack friend (Memory) holds the game while it runs.',
        'The TV friend (Output) shows the game on the screen.',
      ],
    },
    handsOn: {
      intro: 'Label the computer diagram: match each part to its job.',
      activity: match('Inside a computer', 'Match each part to what it does.', [
        ['Keyboard', 'Input: you type information in'],
        ['Processor (CPU)', 'Processing: follows the instructions'],
        ['Memory (RAM)', 'Remembers what you are working on'],
        ['Storage drive', 'Keeps files even when switched off'],
        ['Screen', 'Output: shows pictures and words'],
      ], 'Part', 'Job'),
    },
    challenge: {
      task: 'Build-a-Computer Anatomy Diagram: draw a computer, a tablet or a smart speaker and label its inputs, outputs and brain.',
      criteria: ['I labelled at least 2 inputs and 2 outputs.', 'I showed where the processor (brain) is.', 'I can say what hardware and software mean.'],
      activity: sort('Hardware or software?', 'Sort each thing.', ['Hardware (you can touch it)', 'Software (instructions)'], [
        ['Mouse', 0], ['Speaker', 0], ['Processor chip', 0], ['Scratch', 1], ['A game app', 1], ['A web browser', 1],
      ]),
    },
    debug: {
      intro: 'A friend says the screen is the brain of the computer. Help them fix the mistake.',
      activity: bug('Where is the brain?', 'Find the wrong sentence and choose the fix.', ['The keyboard is an input.', 'The screen is the computer’s brain.', 'The speaker is an output.', 'Memory holds what you are working on.'], 1, ['The processor (CPU) is the brain; the screen is an output', 'The keyboard is the brain', 'The speaker is the brain'], 'The screen only shows output. The CPU chip does the thinking.'),
    },
    check: quiz([
      q('Which is an INPUT device?', ['Speaker', 'Camera', 'Screen'], 1),
      q('Which is an OUTPUT device?', ['Mouse', 'Keyboard', 'Speaker'], 2),
      q('What is software?', ['Parts you can touch', 'Instructions that tell the computer what to do', 'The plug'], 1),
    ]),
    expected: 'A labelled computer diagram showing inputs, outputs, the processor and memory.',
  },
  {
    week: 27,
    platform: 'tech-explorers',
    activityLabel: 'Tally builder (data collection) + chart questions',
    explain: [
      'Data is a collection of facts. Favourite colours, shoe sizes and the weather are all data!',
      'A survey asks people the same question and records their answers.',
      'Tally marks help us count: draw 4 lines, then cross them with the 5th line. Count in fives!',
      'A table puts the data in neat groups (categories) with a total for each.',
    ],
    vocab: {
      Data: 'Facts and numbers we collect.',
      Information: 'What data tells us.',
      Survey: 'Asking many people the same question.',
      Category: 'A group, like "chocolate" or "vanilla".',
      Tally: 'Marks used to count, in groups of five.',
      Count: 'Find how many.',
    },
    guided: {
      intro: 'The Great Ice Cream Survey.',
      steps: ['Ask: "What is your favourite ice cream flavour?"', 'For each answer, add one tally mark next to that flavour.', 'Count the tallies in fives.', 'Write the totals in a table.'],
    },
    handsOn: {
      intro: 'Run a pretend ice cream survey. Click a flavour each time a friend answers, then answer the questions.',
      activity: {
        type: 'chart',
        mode: 'tally',
        title: 'Ice cream survey',
        prompt: 'Add the votes from the survey card: Chocolate 7, Vanilla 4, Strawberry 5, Mint 2. Then answer the questions.',
        data: [
          { label: 'Chocolate', value: 7, icon: '🍫' },
          { label: 'Vanilla', value: 4, icon: '🍦' },
          { label: 'Strawberry', value: 5, icon: '🍓' },
          { label: 'Mint', value: 2, icon: '🌿' },
        ],
        questions: [
          q('Which flavour got the most votes (the maximum)?', ['Vanilla', 'Chocolate', 'Mint'], 1),
          q('Which got the fewest (the minimum)?', ['Mint', 'Strawberry', 'Chocolate'], 0),
          q('How many people answered altogether?', ['16', '18', '20'], 1),
        ],
      },
    },
    challenge: {
      task: 'Classroom Preference Survey: ask 10 people one question (favourite pet, sport or superhero). Record tallies and make a table.',
      criteria: ['I asked 10 people the same question.', 'I used tally marks.', 'My table totals add up to 10.'],
    },
    debug: {
      intro: 'Someone counted these tally marks wrong. Find the mistake.',
      activity: bug('Tally mix-up', 'Each crossed group of tallies (𝍸) means 5. Find the wrong total.', ['Cats: 𝍸 || = 7', 'Dogs: 𝍸 𝍸 = 10', 'Fish: ||| = 4', 'Birds: | = 1'], 2, ['Fish should be 3', 'Dogs should be 2', 'Cats should be 5'], '||| is three single tallies, so the total is 3.'),
    },
    check: quiz([
      q('What is data?', ['Facts we collect', 'Only very big numbers', 'A kind of robot'], 0),
      q('A crossed group of tally marks means…', ['1', '5', '10'], 1),
      q('What is a survey?', ['Asking many people the same question', 'A drawing', 'A song'], 0),
    ]),
    expected: 'A survey data sheet with tally marks and correct totals.',
  },
  {
    week: 28,
    platform: 'tech-explorers',
    activityLabel: 'Bar chart builder + chart interpretation',
    adaptation: 'Canva Kids graphing is replaced by an in-browser bar chart builder.',
    explain: [
      'A chart is a picture of data. It helps us see the answer fast.',
      'In a bar chart, taller bars mean bigger numbers. All bars must start from the same bottom line, or the picture lies!',
      'In a pictograph, a little picture stands for a number. A key tells you what each picture means.',
    ],
    vocab: {
      Chart: 'A picture that shows data.',
      Graph: 'Another word for a chart.',
      'Bar Chart': 'A chart with bars; taller means more.',
      Pictograph: 'A chart that uses pictures.',
      Compare: 'Look at how things are the same or different.',
      Total: 'All of them added together.',
    },
    guided: {
      intro: 'Skyscraper Chart Build.',
      steps: ['Draw a line at the bottom for every bar to start from.', 'Write the categories under the line.', 'Make each bar as tall as its number.', 'Add a title and labels.'],
    },
    handsOn: {
      intro: 'Build a bar chart of favourite animals. Make each bar the right height, then answer the questions.',
      activity: {
        type: 'chart',
        mode: 'build',
        title: 'Favourite animals chart',
        prompt: 'Votes: Dog 6, Cat 4, Rabbit 2, Fish 3. Use + and − to make each bar the right height.',
        data: [
          { label: 'Dog', value: 6, icon: '🐶' },
          { label: 'Cat', value: 4, icon: '🐱' },
          { label: 'Rabbit', value: 2, icon: '🐰' },
          { label: 'Fish', value: 3, icon: '🐟' },
        ],
        questions: [
          q('How many more votes did Dog get than Cat?', ['1', '2', '4'], 1),
          q('Which animal has the shortest bar?', ['Rabbit', 'Fish', 'Cat'], 0),
          q('What is the total number of votes?', ['13', '15', '17'], 1),
        ],
      },
    },
    challenge: {
      task: 'Visual Chart Designer: turn your Week 27 survey into a bar chart AND a pictograph, with a title, labels and one sentence about what it shows.',
      criteria: ['My bars start at the same line.', 'My chart has a title and labels.', 'I wrote what the chart tells us.'],
      activity: {
        type: 'chart',
        mode: 'read',
        title: 'Read a pictograph',
        prompt: 'In this pictograph, each ⭐ means 2 children. Answer the questions.',
        pictograph: true,
        unit: '2 children',
        data: [
          { label: 'Football', value: 8, icon: '⭐' },
          { label: 'Swimming', value: 4, icon: '⭐' },
          { label: 'Dancing', value: 6, icon: '⭐' },
        ],
        questions: [
          q('How many children chose Swimming?', ['2', '4', '8'], 1),
          q('How many stars are shown for Football?', ['4', '8', '2'], 0),
        ],
      },
    },
    debug: {
      intro: 'This chart is misleading! What went wrong?',
      activity: mc('Floating bars', 'Picture a chart where the Cat bar starts halfway up the page, so it looks taller than Dog even though Cat has 4 votes and Dog has 6.', [
        q('What is the bug?', ['The bars do not start from the same bottom line', 'The title is too big', 'Dogs are better than cats'], 0, 'All bars must start at the same baseline so heights can be compared fairly.'),
      ]),
    },
    check: quiz([
      q('In a bar chart, a taller bar means…', ['a bigger number', 'a smaller number', 'a nicer colour'], 0),
      q('In a pictograph, each 🍎 = 2. Three 🍎 means…', ['3', '5', '6'], 2),
      q('Why do charts need titles?', ['So we know what the data is about', 'To make them longer', 'They do not need titles'], 0),
    ]),
    expected: 'A bar chart and pictograph of real survey data, with a written conclusion.',
  },
  {
    week: 29,
    platform: 'tech-explorers',
    activityLabel: 'AI classifier demo (training examples) + categorisation',
    adaptation: 'The live Teachable Machine webcam demo is replaced by a built-in, offline classifier with picture examples. No camera and no external AI service are used.',
    explain: [
      'Artificial Intelligence (AI) is a computer program that learns patterns from lots of examples. Then it makes a guess, called a prediction.',
      'AI is not alive. It has no feelings and does not think like you. It only finds patterns in the examples it was given.',
      'If the examples are not good, the guesses are not good. If an AI only sees green apples, it may not know a red apple is an apple!',
      'Computers are great at fast, repeating jobs. People are great at kindness, creativity and caring.',
    ],
    vocab: {
      'Artificial Intelligence (AI)': 'A computer program that learns patterns to make guesses.',
      'Machine Learning': 'How a computer learns from examples.',
      Pattern: 'Something that repeats or is similar.',
      Training: 'Showing the computer many examples.',
      Prediction: 'The computer’s best guess.',
    },
    guided: {
      intro: 'Train the robot: teach it the difference between fruit.',
      steps: ['Show the robot examples of apples and bananas.', 'Tell it which is which (this is training).', 'Show it a new fruit. It predicts the answer by finding the closest pattern.', 'Notice: if we only show green apples, it gets confused by a red apple.'],
    },
    handsOn: {
      intro: 'Train a tiny AI! Add training examples, then test its predictions. What happens when the examples are missing something?',
      activity: {
        type: 'classifier',
        dataset: 'fruit',
        title: 'Fruit sorter AI',
        prompt: 'Click training examples to teach the AI, then test it on new fruit.',
        questions: [
          q('The AI was trained only on green apples. A red apple appears. What might happen?', ['It might guess wrong', 'It will always be right', 'It will eat the apple'], 0),
          q('How can we make the AI better?', ['Give it more and different examples', 'Give it fewer examples', 'Turn off the screen'], 0),
        ],
      },
    },
    challenge: {
      task: 'Smart Tech Sorting: sort 8 technologies into "uses AI" and "does not use AI". Then make a poster: what AI helps with, and the human superpowers it cannot replace.',
      criteria: ['I sorted all 8 technologies.', 'I named one thing AI helps people do.', 'I named one human superpower.'],
      activity: sort('Smart tech sort', 'Which of these use AI to make predictions?', ['Uses AI (learns patterns)', 'Does not use AI'], [
        ['Voice assistant that understands speech', 0],
        ['Self-driving car camera', 0],
        ['Photo app that finds faces', 0],
        ['Video app that suggests what to watch', 0],
        ['Flashlight', 1],
        ['Simple microwave timer', 1],
        ['Light switch', 1],
        ['Pencil sharpener', 1],
      ]),
    },
    debug: {
      intro: 'True or false? Fix the myths about AI.',
      activity: tf('AI myths', 'Decide which sentences are true.', [
        ['AI is alive and has feelings.', false, 'AI is a computer program. It has no feelings.'],
        ['AI learns from examples.', true],
        ['AI is always right.', false, 'AI can make mistakes, especially with poor examples.'],
        ['People are good at kindness and creativity.', true],
      ]),
    },
    check: quiz([
      q('What does AI learn from?', ['Examples (data)', 'Magic', 'Dreams'], 0),
      q('Is AI alive?', ['Yes', 'No, it is a computer program', 'Only at night'], 1),
      q('What is a human superpower?', ['Kindness', 'Doing a million sums a second', 'Never sleeping'], 0),
    ]),
    expected: 'A sorted smart-tech chart and a poster of what AI can do and what humans do best.',
  },
  {
    week: 30,
    platform: 'tech-explorers',
    activityLabel: 'Categorisation (private vs safe) + scenario multiple choice',
    explain: [
      'Some information is safe to share, like your favourite colour. Some is private: your full name, home address, phone number, school and passwords.',
      'Online, never share private information unless a trusted adult says it is OK.',
      'If something is confusing or scary on a screen: STOP, TELL a grown-up, and PROTECT your secrets.',
      'A website can look fun and colourful and still not be safe. Pop-ups saying "You won a prize!" are often tricks.',
    ],
    vocab: {
      Private: 'Only for you and your family.',
      'Personal Information': 'Facts about you, like your address.',
      Password: 'A secret word that protects your account.',
      Superhero: 'Someone who protects others, like you protecting your secrets!',
      'Trusted Adult': 'A grown-up who keeps you safe, like a parent or teacher.',
    },
    guided: {
      intro: 'The Superhero Dilemma: what should a safety superhero do?',
      steps: ['A pop-up says "You Won a Free Tablet! Type your address!" → STOP. Do not type. Tell a grown-up.', 'A stranger sends a chat message → Do not answer. Tell a grown-up.', 'A link looks broken or strange → Do not click. Ask a grown-up.'],
    },
    handsOn: {
      intro: 'Sort each piece of information: is it safe to share, or private?',
      activity: sort('Safe or secret?', 'Sort each item into Green Safe or Red Secret.', ['Green: safe to share', 'Red: private, keep secret'], [
        ['Favourite colour', 0], ['Favourite food', 0], ['Favourite game', 0], ['Pet’s favourite toy', 0],
        ['Home address', 1], ['Full name', 1], ['Phone number', 1], ['Password', 1], ['School name', 1],
      ]),
    },
    challenge: {
      task: 'Digital Superhero Shield: draw a shield with your 3 golden safety rules: Stop, Tell a Grown-up, Protect Secrets. Ask a grown-up to sign your pledge.',
      criteria: ['My shield shows all 3 rules.', 'I can name 3 things that are private.', 'A grown-up has seen my pledge.'],
      activity: mc('Superhero choices', 'What should a safety superhero do?', [
        q('A pop-up says "You won! Type your address to get your prize."', ['Type the address', 'Stop and tell a grown-up', 'Click it many times'], 1),
        q('Someone you do not know sends you a message in a game.', ['Answer with your name', 'Do not answer; tell a grown-up', 'Send a photo'], 1),
        q('Which is the strongest password idea?', ['1234', 'BananaPurpleDolphin!', 'password'], 1),
      ]),
    },
    debug: {
      intro: 'This online profile shares too much! Find the line that should be removed.',
      activity: bug('Oversharing profile', 'Click the private information.', ['Nickname: StarCoder', 'Favourite animal: Dolphin', 'Lives at: 12 Rose Street', 'Likes: drawing and Scratch'], 2, ['Remove the home address', 'Remove the favourite animal', 'Remove the nickname'], 'A home address is private information and should never be posted.'),
    },
    check: quiz([
      q('Which is private information?', ['Favourite colour', 'Home address', 'Favourite fruit'], 1),
      q('Something scary appears on your screen. What do you do first?', ['Stop and tell a trusted adult', 'Keep clicking', 'Share it with friends'], 0),
      q('A website looks fun and colourful. Is it always safe?', ['Yes', 'No, ask a grown-up before typing information', 'Only on weekends'], 1),
    ]),
    expected: 'A safety shield with three golden rules, and you can name what is private.',
  },
  {
    week: 31,
    platform: 'tech-explorers',
    activityLabel: 'Problem statement builder + idea organiser',
    explain: [
      'Technology can help people, animals and the planet. Inventors start with empathy: they notice what is hard for someone.',
      'An invention does not have to be a big robot. It can be a simple app, a sensor or an alert.',
      'A good invention plan says: who it helps, what problem it solves, and how it helps.',
    ],
    vocab: {
      Invent: 'To make something new.',
      Empathy: 'Understanding how someone else feels.',
      Problem: 'Something that is hard or not working.',
      Solution: 'A way to fix a problem.',
      Community: 'The people and places around you.',
      Innovation: 'A new idea that makes things better.',
    },
    guided: {
      intro: 'Real-World Inventions Tour.',
      steps: ['A solar trash can tells workers when it is full. Problem: overflowing bins.', 'A wildlife camera takes pictures of animals at night. Problem: we cannot watch all night.', 'A reading app reads words out loud. Problem: some words are hard to read.', 'Each invention starts with a person (or animal) and a problem.'],
    },
    handsOn: {
      intro: 'Build a problem statement for your invention.',
      activity: { type: 'problem-statement', title: 'My invention problem', prompt: 'Choose who you want to help and what is hard for them.', examples: ['Our school pets need fresh water because we forget to refill the bowl at weekends.', 'Grandparents need a reminder to drink water because it is easy to forget.'] },
    },
    challenge: {
      task: 'Inventor’s Blueprint: choose a school, family, animal or planet challenge and sketch your dream tech helper.',
      criteria: ['My blueprint says who it helps.', 'It says what problem it solves.', 'It shows how the invention works.'],
      activity: { type: 'idea-organiser', title: 'Invention ideas', prompt: 'Write at least 3 invention ideas, then score them.', minIdeas: 3, criteria: ['Helps a lot', 'Could really be built', 'Fun to make'] },
    },
    debug: {
      intro: 'Which invention plan is missing something important?',
      activity: mc('Plan check', 'Read the plan: "My invention is a big shiny robot. It has lasers."', [
        q('What is missing from this plan?', ['Who it helps and what problem it solves', 'A colour', 'Nothing is missing'], 0, 'Great inventions start with a person and a problem.'),
      ]),
    },
    check: quiz([
      q('What is empathy?', ['Understanding how someone else feels', 'A kind of battery', 'A fast computer'], 0),
      q('Does an invention have to be a big robot?', ['Yes', 'No, it can be a simple app or sensor', 'Only on TV'], 1),
      q('A good invention plan says…', ['who it helps and how', 'only its colour', 'nothing'], 0),
    ]),
    expected: 'A Technology for Good invention blueprint with a problem, a smart invention and how it helps.',
  },
];

