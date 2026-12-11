import type { LessonContent } from '../../src/courses/types';
import { bug, mc, q, quiz, sort, tf } from '../helpers';

const SIM_NOTE = 'Simulations run as built-in interactive models in the browser (HTML canvas). Students may optionally rebuild simplified versions in Scratch.';
const NO_CANVA = 'Canva is not used; findings are recorded with the built-in planner.';

/** Young Innovators Module 5: Simulations, Science & Systems (Weeks 35–43). Source: Young Innovators PDF pages 52–60. */
export const lessons: LessonContent[] = [
  {
    week: 35,
    platform: 'simulation',
    activityLabel: 'Particle simulation (parameters) + categorisation (assumptions)',
    adaptation: SIM_NOTE,
    explain: [
      'A simulation is a computer model of a real system. It follows simple rules to imitate what happens in real life.',
      'Every model makes assumptions: things it simplifies or leaves out. Our molecules are perfect circles that never lose energy. Real molecules are not!',
      'Parameters are the settings you can change, like speed or the number of particles. Changing one parameter and watching the result is how scientists use models.',
      'System dynamics: many simple agents following simple rules can create complex behaviour.',
    ],
    vocab: {
      Simulation: 'A computer model that imitates a real system.',
      Model: 'A simplified version of something real.',
      Parameter: 'A setting you can change in a model.',
      Assumption: 'Something the model simplifies or takes for granted.',
      'System Dynamics': 'How the parts of a system affect each other over time.',
    },
    guided: {
      intro: 'A bouncing molecule model.',
      steps: ['Each particle has a position and a velocity.', 'Each tick: position = position + velocity.', 'If it hits a wall, flip that part of the velocity (bounce).', 'Press Start, then change Speed and Particle count and watch how busy the box becomes.'],
    },
    handsOn: {
      intro: 'Parameter Tweaker Lab: change the parameters and observe the system.',
      activity: {
        type: 'simulation',
        model: 'particles',
        title: 'Bouncing molecules',
        prompt: 'Press Start. Change one slider at a time and watch the collision counter.',
        tryThis: ['Double the particle count. What happens to the number of collisions?', 'Set speed to the minimum. Then the maximum.', 'Press Reset to return to the starting values.'],
        questions: [
          q('More particles in the same box means…', ['more collisions', 'fewer collisions', 'no change'], 0),
          q('Which is an assumption of this model?', ['Particles never lose energy', 'Particles are real', 'The box is infinite'], 0),
        ],
      },
    },
    challenge: {
      task: 'Design a simulation of bees visiting flowers or shoppers in a shop. Write the agents, the rules for arriving and leaving, and the parameters you would let users change.',
      criteria: ['I listed the agents.', 'I wrote at least 3 rules.', 'I named 2 parameters and 1 assumption.'],
      activity: { type: 'planner', title: 'Agent simulation design', prompt: 'Plan your model.', fields: [{ label: 'Agents', hint: 'e.g. bees, flowers' }, { label: 'Rules', hint: 'e.g. a bee flies to the nearest flower with nectar', long: true }, { label: 'Parameters', hint: 'e.g. number of bees, nectar refill speed' }, { label: 'Assumptions', hint: 'e.g. all bees fly at the same speed' }] },
    },
    debug: {
      intro: 'Two particles become permanently stuck together.',
      activity: bug('Fused agents', 'Find the step that causes the sticking.', ['if two particles overlap then', '    flip both velocities', 'move each particle by its velocity'], 1, ['After flipping, also separate them so they no longer overlap', 'Flip only one velocity', 'Remove the move step'], 'If they still overlap on the next tick, the velocities flip back again, so they stay stuck.'),
    },
    check: quiz([
      q('What is a simulation?', ['A rule-based computer model of a real system', 'A video recording', 'A real experiment outside'], 0),
      q('What is a parameter?', ['A setting you can change', 'A bug', 'The real world'], 0),
      q('Why do models make assumptions?', ['To keep them simple enough to build', 'To be perfectly realistic', 'By accident only'], 0),
    ]),
    expected: 'An interactive rule-based agent simulation you can explain, plus a model design of your own.',
  },
  {
    week: 36,
    platform: 'simulation',
    activityLabel: 'Ecosystem simulation (predator–prey) + chart + find the error',
    adaptation: SIM_NOTE,
    explain: [
      'An ecosystem links producers (plants that make food from sunlight), herbivores (eat plants) and predators (eat animals).',
      'In our model each animal has energy. It loses energy every step, gains energy when it eats, has babies when it has plenty, and dies when energy reaches 0.',
      'Populations rise and fall in waves: more rabbits → more food for foxes → more foxes → fewer rabbits → foxes go hungry → fewer foxes → rabbits recover.',
      'Equilibrium is when the populations stay roughly balanced.',
    ],
    vocab: {
      Ecosystem: 'Living things and their environment, working together.',
      Predator: 'An animal that hunts other animals.',
      Prey: 'An animal that is hunted.',
      Producer: 'A plant that makes its own food.',
      Equilibrium: 'A balanced state that stays steady.',
      Population: 'How many of one species live in an area.',
    },
    guided: {
      intro: 'Energy rules for a rabbit.',
      steps: ['Rabbit starts with Energy = 10.', 'Each step: Energy − 1.', 'Eats clover: Energy + 5.', 'Energy ≥ 20: has a baby (energy split).', 'Energy = 0: the rabbit dies.'],
    },
    handsOn: {
      intro: 'Carrying Capacity Experiment: change the starting populations and find the tipping point.',
      activity: {
        type: 'simulation',
        model: 'ecosystem',
        title: 'Clover, rabbits and foxes',
        prompt: 'Press Start and watch the population graph. Then change the sliders and run again.',
        tryThis: ['Start with very many rabbits and few clover. What happens to the clover?', 'Remove all foxes. What happens to the rabbits over time?', 'Find settings where all three species survive for 300 steps.'],
        questions: [
          q('With no foxes, the rabbit population usually…', ['grows until the clover runs out, then crashes', 'stays exactly the same', 'disappears immediately'], 0),
          q('Why do fox numbers rise after rabbit numbers rise?', ['More food for foxes', 'Foxes like sunshine', 'Random chance only'], 0),
        ],
      },
    },
    challenge: {
      task: 'Design an ocean or forest ecosystem with three species: plants/plankton, herbivores and apex predators. Use the simulator to find a balanced starting mix.',
      criteria: ['All three levels are included.', 'I found settings where all species survive for 300 steps.', 'I can explain the population waves.'],
    },
    debug: {
      intro: 'Ecological collapse bug: predators keep multiplying even after all prey are gone.',
      activity: bug('Immortal predators', 'Find the faulty rule.', ['Each step: fox energy − 1', 'If touching rabbit: fox energy + 8', 'If fox energy ≥ 15: make a baby fox', 'If fox energy ≤ 0: (nothing happens)'], 3, ['Make foxes die (delete clone) when energy ≤ 0', 'Give foxes more energy', 'Remove the baby rule'], 'Foxes never die, so starving foxes stay forever and keep breeding when they have leftover energy.'),
    },
    check: quiz([
      q('What is a producer?', ['A plant that makes its own food', 'A predator', 'A rabbit'], 0),
      q('What happens to prey if predators disappear?', ['Prey can grow until food runs out', 'Prey vanish', 'Nothing ever changes'], 0),
      q('Equilibrium means…', ['populations stay roughly balanced', 'everything dies', 'one species wins forever'], 0),
    ]),
    expected: 'An interactive multi-species ecosystem with population counters and a balanced setting you discovered.',
  },
  {
    week: 37,
    platform: 'simulation',
    activityLabel: 'Weather simulation (water cycle) + true/false + find the error',
    adaptation: SIM_NOTE,
    overrides: { extension: 'Add an extreme weather alert: show a Blizzard warning when temperature is very low and clouds are thick, or a Heatwave warning when it is very hot and dry.' },
    explain: [
      'The water cycle: the sun heats water so it evaporates (turns to vapour and rises). High up it cools and condenses into clouds. When clouds are heavy, water falls as precipitation (rain or snow) and collects in seas and lakes.',
      'Our model uses variables: temperature, humidity (how much water vapour is in the air) and wind.',
      'Rules decide the weather state: if temperature > 0 and clouds > 50 → rain. If temperature ≤ 0 and clouds > 50 → snow. Few clouds → dry.',
    ],
    vocab: {
      Evaporation: 'Water turning into vapour and rising.',
      Condensation: 'Vapour cooling into droplets (clouds).',
      Precipitation: 'Water falling as rain, sleet or snow.',
      Temperature: 'How hot or cold it is.',
      Variable: 'A value in a model that can change.',
    },
    guided: {
      intro: 'Weather state rules.',
      steps: ['Raise the Sun heat slider: evaporation increases and clouds build up.', 'When cloud density passes 50, precipitation starts.', 'Lower the temperature below 0 °C: rain becomes snow.', 'Turn the wind up: clouds drift away faster.'],
    },
    handsOn: {
      intro: 'Cloud Machine Lab: control heat, temperature and wind and watch the water cycle.',
      activity: {
        type: 'simulation',
        model: 'weather',
        title: 'Water cycle and weather',
        prompt: 'Press Start. Use the sliders and read the weather state.',
        tryThis: ['Make it rain.', 'Make it snow.', 'Create a drought (no precipitation).'],
        questions: [
          q('Which change makes clouds form faster?', ['More sun heat (more evaporation)', 'Less water', 'Turning the simulation off'], 0),
          q('Clouds are thick and the temperature is −5 °C. What falls?', ['Snow', 'Rain', 'Nothing'], 0),
        ],
      },
    },
    challenge: {
      task: 'Use the simulator to produce rain, snow and drought, and write down the settings and rules that cause each.',
      criteria: ['I produced all three weather states.', 'I recorded the settings for each.', 'I explained which rule caused each state.'],
      activity: { type: 'planner', title: 'Weather experiment notes', prompt: 'Record the settings that produced each state.', fields: [{ label: 'Rain settings', hint: 'heat, temperature, wind' }, { label: 'Snow settings', hint: '' }, { label: 'Drought settings', hint: '' }, { label: 'The rule that decides rain vs snow', hint: '' }] },
    },
    debug: {
      intro: 'Snow keeps falling even when the temperature is 30 °C.',
      activity: bug('Summer snow', 'Find the faulty rule.', ['if clouds > 50 and temperature > 0 then make rain', 'if clouds > 50 then make snow'], 1, ['Add "and temperature ≤ 0" to the snow rule', 'Delete the rain rule', 'Change 50 to 5'], 'The snow rule never checks temperature, so it runs whenever clouds are thick.'),
    },
    check: tf('Water cycle facts', 'True or false?', [
      ['Evaporation happens faster when it is warmer.', true],
      ['Condensation is water vapour cooling into droplets.', true],
      ['Precipitation only means rain.', false, 'It includes rain, sleet, hail and snow.'],
      ['A model’s rules can be wrong even if it looks realistic.', true],
    ]),
    expected: 'An interactive water-cycle simulation and notes on the settings that cause rain, snow and drought.',
  },
  {
    week: 38,
    platform: 'simulation',
    activityLabel: 'Orbit simulation (gravity and speed) + matching + find the error',
    adaptation: SIM_NOTE,
    explain: [
      'An orbit is a balance: the planet moves forward fast, and gravity pulls it towards the Sun. Together they bend the path into a circle or ellipse.',
      'Planets closer to the Sun move faster and take less time to go round (Mercury: 88 days). Far planets are slower (Neptune: about 165 years).',
      'If a planet is too slow, gravity wins and it falls inwards. Too fast and it escapes.',
      'In Scratch you can fake an orbit with angles: go to x: (radius × cos(angle)), y: (radius × sin(angle)), and increase the angle each tick.',
    ],
    vocab: {
      Orbit: 'The curved path of one object around another.',
      Gravity: 'The pull between objects with mass.',
      Revolution: 'One complete trip around an orbit.',
      Ellipse: 'A stretched circle shape.',
      Velocity: 'Speed in a direction.',
      Celestial: 'To do with space and the sky.',
    },
    guided: {
      intro: 'Kepler’s speed lab.',
      steps: ['Start the simulator. Each planet has a distance and a starting speed.', 'Watch: the inner planet completes many laps while the outer one does one.', 'Use the "Launch speed" slider on the test planet: too slow → it spirals in; too fast → it escapes.'],
    },
    handsOn: {
      intro: 'Orbit lab: find the launch speed that keeps the test planet in a stable orbit.',
      activity: {
        type: 'simulation',
        model: 'orbit',
        title: 'Solar system sandbox',
        prompt: 'Press Start. Change the test planet’s launch speed and gravity strength.',
        tryThis: ['Find a speed that makes a near-circular orbit.', 'Make the test planet escape.', 'Make it fall into the Sun. Then Reset.'],
        questions: [
          q('Which planet completes an orbit fastest?', ['The one closest to the Sun', 'The one furthest away', 'They are all the same'], 0),
          q('If the launch speed is too low…', ['gravity pulls the planet inwards', 'it flies away', 'nothing changes'], 0),
        ],
      },
    },
    challenge: {
      task: 'Plan a solar system with the Sun and at least 4 planets in the right speed order, and clickable fact cards.',
      criteria: ['Planets are in the right order of distance.', 'Inner planets move faster.', 'Each planet has one real fact.'],
      activity: mc('Planet facts', 'Use real facts for your planet cards.', [q('Which planet is closest to the Sun?', ['Mercury', 'Mars', 'Neptune'], 0), q('Which is the largest planet?', ['Jupiter', 'Earth', 'Venus'], 0), q('About how long is one Earth year?', ['365 days', '88 days', '30 days'], 0)]),
    },
    debug: {
      intro: 'Orbital drift: the planet’s circle slowly grows until it leaves the screen.',
      activity: bug('Spiralling planet', 'Find the step that makes the radius grow.', ['set radius to 120', 'forever', '    change angle by 2', '    change radius by 0.1', '    go to x: (radius × cos(angle)) y: (radius × sin(angle))'], 3, ['Remove "change radius by 0.1" so the radius stays constant', 'Change angle by 20', 'Set radius to 0'], 'A circular orbit has a fixed radius. Increasing it every tick creates a spiral.', true),
    },
    check: quiz([
      q('What keeps a planet in orbit?', ['A balance of forward motion and gravity', 'Strings', 'Magnets'], 0),
      q('Inner planets move…', ['faster', 'slower', 'the same'], 0),
      q('An ellipse is…', ['a stretched circle', 'a square', 'a spiral'], 0),
    ]),
    expected: 'A stable orbit found in the sandbox and a plan for a 4+ planet solar system.',
  },
  {
    week: 39,
    platform: 'simulation',
    activityLabel: 'Physics simulation (gravity and bounce) + predict + find the error',
    adaptation: SIM_NOTE,
    explain: [
      'A simple gravity engine uses velocity: each tick, y changes by y velocity, then y velocity decreases by gravity (falls faster and faster).',
      'When the ball hits the floor, flip the velocity and multiply by a restitution (bounciness) number: 0.9 = super bouncy, 0.2 = heavy beanbag.',
      'Set the ball exactly on the floor when it lands, so it never sinks inside.',
      'Add x velocity for a throw: the path becomes a curved arc called a parabola.',
    ],
    vocab: {
      Gravity: 'The pull that makes things fall.',
      Restitution: 'How bouncy something is (0 to 1).',
      Bounce: 'Rebounding after hitting a surface.',
      Velocity: 'Speed in a direction.',
      'Physics Engine': 'Code that imitates real-world motion.',
    },
    guided: {
      intro: 'The 3-line gravity loop.',
      steps: ['change y by (y velocity).', 'change y velocity by −1 (gravity).', 'if touching Ground: set y to the floor, set y velocity to (0 − y velocity × 0.7).', 'Each bounce is 70% as strong as the last.'],
    },
    handsOn: {
      intro: 'Bouncy Ball Calibration: test different materials.',
      activity: {
        type: 'simulation',
        model: 'bounce',
        title: 'Bounce lab',
        prompt: 'Drop the ball. Change gravity and bounciness. Watch the bounce height counter.',
        tryThis: ['Bounciness 0.9 vs 0.2: count the bounces.', 'Double gravity. Does the ball fall faster?', 'Add sideways speed for a throw arc.'],
        questions: [
          q('Which bounciness acts like a beanbag?', ['0.2', '0.9', '1.0'], 0),
          q('Why does each bounce get lower?', ['Energy is lost at each bounce (restitution < 1)', 'Gravity switches off', 'The floor moves'], 0),
        ],
      },
    },
    challenge: {
      task: 'Plan a physics playground game (basketball shooter or pinball arena) using gravity and bounce rules. Test your numbers in the Bounce lab first.',
      criteria: ['I chose gravity and bounciness values by testing.', 'My plan uses x and y velocity.', 'The ball can never sink into the floor.'],
    },
    debug: {
      intro: 'Floor sinking: the ball gets stuck inside the floor.',
      activity: bug('Stuck in the floor', 'Find the missing step.', ['change y by (y velocity)', 'change y velocity by −1', 'if y position < −150 then', '    set y velocity to (0 − y velocity × 0.7)'], 3, ['Also "set y to −150" before flipping the velocity', 'Change 0.7 to 7', 'Remove gravity'], 'The ball is already below the floor when the bounce happens, and a weak bounce may not lift it back out.', true),
    },
    check: quiz([
      q('Each tick, gravity…', ['makes y velocity more negative', 'stops the ball', 'changes colour'], 0),
      q('Restitution 1.0 would mean…', ['no energy lost: it bounces forever', 'no bounce', 'it explodes'], 0),
      q('A thrown ball follows a…', ['parabola (curved arc)', 'square', 'straight line'], 0),
    ]),
    expected: 'A tested set of physics values and a physics playground plan.',
  },
  {
    week: 40,
    platform: 'simulation',
    activityLabel: 'Controlled experiment simulation (trials table) + find the error',
    adaptation: SIM_NOTE,
    explain: [
      'A fair experiment changes exactly ONE thing: the independent variable. You measure what happens: the dependent variable. Everything else stays the same: the controls.',
      'Run several trials and average them, because results can vary a little.',
      'Compare your model’s results with the real world. If they differ, the model’s assumptions may need changing.',
    ],
    vocab: {
      'Independent Variable': 'The one thing you change.',
      'Dependent Variable': 'What you measure.',
      Control: 'Things kept the same.',
      Trial: 'One run of the experiment.',
      Replication: 'Repeating trials to check results.',
    },
    guided: {
      intro: 'Testing gravity vs launch distance.',
      steps: ['Hypothesis: "Stronger gravity makes the ball land closer."', 'Independent variable: gravity (−0.5, −1.0, −2.0).', 'Controls: same launch speed and angle every trial.', 'Measure: landing distance. Run 3 trials each and average.'],
    },
    handsOn: {
      intro: 'Run controlled trials. The lab records each trial in a table.',
      activity: {
        type: 'simulation',
        model: 'experiment',
        title: 'Launch experiment lab',
        prompt: 'Choose ONE variable to test. Keep the others the same. Run at least 3 trials for 2 different values.',
        tryThis: ['Test gravity: −0.5 vs −1.0 vs −2.0.', 'Test launch speed instead (keep gravity fixed).', 'Calculate the average distance for each setting.'],
        questions: [
          q('In a fair test, how many variables do you change at once?', ['One', 'Two', 'All of them'], 0),
          q('Why repeat trials?', ['To check results and reduce random variation', 'To get a different answer', 'No reason'], 0),
        ],
      },
    },
    challenge: {
      task: 'Design and run your own digital experiment with the lab, write a hypothesis and record data for at least 2 settings × 3 trials.',
      criteria: ['A clear hypothesis.', 'Only one independent variable changed.', 'A data table with averages and a conclusion.'],
      activity: { type: 'planner', title: 'Lab report', prompt: 'Write your lab report.', fields: [{ label: 'Hypothesis', hint: 'If I…, then…, because…' }, { label: 'Independent variable', hint: '' }, { label: 'Dependent variable', hint: '' }, { label: 'Controls', hint: '' }, { label: 'Results and averages', hint: '', long: true }, { label: 'Conclusion', hint: 'Was the hypothesis supported?', long: true }] },
    },
    debug: {
      intro: 'Uncontrolled variable: what is wrong with this experiment?',
      activity: mc('Unfair test', 'Trial A: gravity −0.5, launch speed 10. Trial B: gravity −2.0, launch speed 15.', [q('What is wrong?', ['Two variables changed (gravity and speed)', 'Nothing', 'Too many trials'], 0, 'You cannot tell whether gravity or speed caused the difference.')]),
    },
    check: quiz([
      q('The thing you measure is the…', ['dependent variable', 'independent variable', 'control'], 0),
      q('Distances of 30, 32 and 34. The mean is…', ['32', '30', '96'], 0),
      q('Controls are…', ['things kept the same', 'things you change', 'the results'], 0),
    ]),
    expected: 'A controlled digital experiment lab report with data tables.',
  },
  {
    week: 41,
    platform: 'simulation',
    activityLabel: 'Telemetry mini-game (data collection) + data cleaning + categorisation',
    adaptation: SIM_NOTE + ' Google Forms is not used; data stays in the browser and contains no personal information.',
    explain: [
      'A dataset is a collection of data. Telemetry is data a program records automatically, like how many times players fail each level.',
      'Good questions are measurable and not biased. "Which level was hardest?" is better than "Wasn’t level 2 terrible?"',
      'Sample size is how many results you collect. More results give more reliable answers.',
      'Clean your data: remove duplicates, blanks and joke answers, but do not delete real results you do not like!',
      'Privacy: collect only what you need. Never record names, faces or addresses without consent.',
    ],
    vocab: {
      Dataset: 'A collection of related data.',
      Telemetry: 'Data recorded automatically by a program.',
      Survey: 'Asking people questions to collect data.',
      'Sample Size': 'How many results are collected.',
      Bias: 'Something that unfairly pushes results one way.',
      'Categorical Data': 'Data in groups or labels, like colours.',
    },
    guided: {
      intro: 'Adding telemetry to a game.',
      steps: ['In Scratch, make a list called "deaths by level".', 'Each time the player loses a life, add the current level number to the list.', 'After many plays, count how many times each level appears: the most frequent level is the hardest.'],
    },
    handsOn: {
      intro: 'Play the reaction mini-game. The telemetry tracker records every attempt automatically. Then clean the data.',
      activity: {
        type: 'simulation',
        model: 'telemetry',
        title: 'Reaction game telemetry',
        prompt: 'Play at least 6 rounds. Then press "Clean data" and answer the questions.',
        tryThis: ['Play 6 rounds of each level.', 'Look at the raw log: find blanks and duplicates.', 'Clean the data and compare levels.'],
        questions: [
          q('What does telemetry record?', ['Data automatically while the program runs', 'Players’ names', 'Nothing'], 0),
          q('Why remove duplicate entries?', ['They count the same event twice', 'They are too long', 'They are personal'], 0),
        ],
      },
    },
    challenge: {
      task: 'Plan a survey kiosk or in-game telemetry tracker in Scratch: choose a measurable question, the data to log in a list, and how you will clean it.',
      criteria: ['The question is measurable and unbiased.', 'No personal information is collected.', 'I wrote my data-cleaning rules.'],
    },
    debug: {
      intro: 'Clean this raw data: which entries should be removed?',
      activity: sort('Data cleaning', 'Favourite STEM tool survey. Keep or remove?', ['Keep', 'Remove'], [
        ['Scratch', 0], ['Microscope', 0], ['Calculator', 0],
        ['(blank)', 1, 'Blank entries carry no information.'],
        ['Scratch (same person answered twice)', 1, 'Duplicates count one person twice.'],
        ['a dragon lol', 1, 'Out-of-bounds joke response.'],
      ]),
    },
    check: quiz([
      q('Which question is unbiased?', ['Which level was hardest for you?', 'Wasn’t level 2 awful?', 'You liked my game, right?'], 0),
      q('Bigger sample size usually gives…', ['more reliable results', 'less reliable results', 'no results'], 0),
      q('Which data should you NOT collect?', ['Home addresses', 'Level numbers', 'Reaction times'], 0),
    ]),
    expected: 'A cleaned telemetry dataset and a plan for an in-game data collector.',
  },
  {
    week: 42,
    platform: 'simulation',
    activityLabel: 'Data visualisation (bar chart builder + scaling) + chart interpretation',
    adaptation: NO_CANVA,
    explain: [
      'Visualising data turns numbers into pictures so patterns jump out.',
      'Bar charts compare categories. Scatter plots show if two numbers are related (a trend).',
      'Scale: if values are big, multiply heights by a small scaling factor so bars fit on the screen. If the factor is 0, every bar disappears!',
      'An outlier is a value very different from the rest. Check whether it is a real result or a data error.',
    ],
    vocab: {
      Visualization: 'A picture of data.',
      'Bar Chart': 'Bars whose heights show values.',
      Axis: 'The line along the side or bottom of a chart.',
      Scale: 'How values are converted to sizes on the chart.',
      Trend: 'A general direction in the data.',
      Outlier: 'A value far from the others.',
    },
    guided: {
      intro: 'A dynamic bar chart generator in Scratch.',
      steps: ['A list holds the data values.', 'For each item: pen down, draw a bar of height (item × scale), pen up, change x by 30.', 'Scale = 300 ÷ (largest value) so the tallest bar always fits.'],
    },
    handsOn: {
      intro: 'Build the chart from the telemetry data, then read it.',
      activity: {
        type: 'chart',
        mode: 'build',
        title: 'Deaths by level',
        prompt: 'Telemetry: Level 1 = 3, Level 2 = 11, Level 3 = 6, Level 4 = 2. Build the bars, then answer.',
        data: [
          { label: 'Level 1', value: 3 },
          { label: 'Level 2', value: 11 },
          { label: 'Level 3', value: 6 },
          { label: 'Level 4', value: 2 },
        ],
        questions: [
          q('Which level is hardest?', ['Level 2', 'Level 4', 'Level 1'], 0),
          q('The tallest bar must fit in 300 pixels. A good scale is…', ['300 ÷ 11 ≈ 27 pixels per death', '0', '1000'], 0),
          q('Level 4 had far fewer deaths. What might explain it?', ['Fewer players reached Level 4', 'Level 4 is broken for sure', 'Charts are always wrong'], 0),
        ],
      },
    },
    challenge: {
      task: 'Turn your Week 41 dataset into a polished chart with clear axis titles, and write two conclusions backed by the data.',
      criteria: ['Bars are correctly scaled.', 'Axes are titled.', 'Two conclusions cite the data.'],
      activity: {
        type: 'chart',
        mode: 'read',
        title: 'Reaction times',
        prompt: 'Average reaction time (in tenths of a second) by time of day. Spot the trend and the outlier.',
        data: [
          { label: '8 am', value: 6 },
          { label: '10 am', value: 5 },
          { label: '12 pm', value: 5 },
          { label: '2 pm', value: 19 },
          { label: '4 pm', value: 7 },
        ],
        questions: [q('Which value is an outlier?', ['2 pm', '10 am', '8 am'], 0), q('What should you do with an outlier?', ['Check if it is a real result or an error', 'Always delete it', 'Make it bigger'], 0)],
      },
    },
    debug: {
      intro: 'All the bars disappeared!',
      activity: bug('Vanishing bars', 'Find the bug in the chart script.', ['set scale to 0', 'for each value in list:', '    draw a bar of height (value × scale)', '    change x by 30'], 0, ['Set scale to 300 ÷ (largest value)', 'Change x by 0', 'Delete the loop'], 'Anything multiplied by 0 is 0, so every bar has zero height.', true),
    },
    check: quiz([
      q('Which chart compares categories best?', ['Bar chart', 'A paragraph', 'A list of names'], 0),
      q('What is a trend?', ['A general direction in data', 'One random value', 'A colour'], 0),
      q('What is an outlier?', ['A value far from the others', 'The average', 'The axis'], 0),
    ]),
    expected: 'A dynamic, correctly scaled data visualization with evidence-based conclusions.',
  },
  {
    week: 43,
    platform: 'simulation',
    activityLabel: 'Simulation showcase (any model) + presentation planner + reflection on limitations',
    adaptation: SIM_NOTE + ' ' + NO_CANVA,
    overrides: { extension: 'Collect the class’s findings into a shared science journal (on paper or in your teacher’s document).' },
    explain: [
      'A science pitch shows the model running, changes a live variable, and points to the data.',
      'Model defense: explain your rules, your assumptions, and how the variables affect each other.',
      'Every model has limitations. Real ecosystems have weather, disease and many more species. Saying what your model leaves out is a sign of a good scientist.',
    ],
    vocab: {
      'Science Expo': 'An event where scientists share their work.',
      'Model Defense': 'Explaining and justifying how your model works.',
      Limitations: 'What a model cannot do or leaves out.',
      Findings: 'What you discovered.',
      'Peer Review': 'Classmates checking and commenting on your work.',
    },
    guided: {
      intro: 'A 90-second science pitch.',
      steps: ['10 s: the question your model answers.', '30 s: run the simulation and change one variable live.', '30 s: show the chart or numbers and your finding.', '20 s: one limitation and how you would improve the model.'],
    },
    handsOn: {
      intro: 'Choose one model to present. Reset it to a balanced baseline and practise changing one variable live.',
      activity: {
        type: 'simulation',
        model: 'ecosystem',
        title: 'Showcase model',
        prompt: 'Reset to the baseline, then demonstrate one change and its effect.',
        tryThis: ['Start from a balanced baseline.', 'Change exactly one variable during your pitch.', 'Point out the effect on the population graph.'],
        questions: [q('Before a showcase, you should…', ['reset the model to a balanced baseline', 'leave it crashed', 'change every slider'], 0)],
      },
    },
    challenge: {
      task: 'Deliver your science simulation presentation, answer questions, and record peer feedback.',
      criteria: ['I explained my model’s rules and assumptions.', 'I demonstrated a live variable change.', 'I described at least one limitation.'],
      activity: { type: 'planner', title: 'Science pitch cue card', prompt: 'Plan your 90-second pitch.', fields: [{ label: 'Question my model answers', hint: '' }, { label: 'Live variable change', hint: 'Which slider and what happens' }, { label: 'Main finding', hint: '', long: true }, { label: 'Limitation and improvement', hint: '', long: true }] },
    },
    debug: {
      intro: 'Which statements show good understanding of models?',
      activity: tf('Model limitations', 'True or false?', [
        ['A simulation can perfectly predict the real world.', false, 'Models simplify reality.'],
        ['Explaining your model’s assumptions makes your presentation stronger.', true],
        ['If the model and the real world disagree, the model might need better rules.', true],
      ]),
    },
    check: quiz([
      q('What is a limitation of a model?', ['Something it leaves out or simplifies', 'Its title', 'Its colour'], 0),
      q('In a science pitch, change…', ['one variable live', 'everything at once', 'nothing'], 0),
      q('Peer review means…', ['classmates checking your work', 'deleting your work', 'a type of graph'], 0),
    ]),
    expected: 'A presented simulation, with a model defense and peer feedback.',
  },
];

