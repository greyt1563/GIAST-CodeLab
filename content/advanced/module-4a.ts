import type { RubricActivity } from '../../src/activities/types';
import type { AdvancedLessonContent } from '../../src/courses/types';
import { bug, checklist, fill, match, mc, order, q, quiz, sort, tf } from '../helpers';
import { ML_ADAPTATION, PANDAS_ADAPTATION, pyFile } from './shared';

/** Module 4 · Artificial Intelligence & Capstone, Months 19–21 (Weeks 73–84). */

const rubric = (title: string, criteria: [string, number][]): RubricActivity => ({
  type: 'rubric',
  title,
  prompt: 'Score your own work honestly against the PDF rubric (points = the rubric percentage). Then show it to your teacher.',
  criteria: criteria.map(([label, max]) => ({ label, max })),
  bands: [
    { min: 85, label: 'Excellent: ready to move on, add an extension challenge.' },
    { min: 65, label: 'Secure: revise the lowest criterion once more.' },
    { min: 0, label: 'Developing: plan a revision session on the lowest two criteria.' },
  ],
});

export const SAMPLE_DATA_NOTE =
  'About the data: every dataset in Module 4 is SAMPLE data, invented for teaching and labelled as such in the code. It describes no real people. When you use your own data, collect it with consent, keep it anonymous (no names, addresses or photos) and keep it on your own device.';

const AI_LIMITS_NOTE =
  'How CodeLab runs this: Python Lab is real Python in your browser, with the standard library only. CodeLab does not connect to any AI service, so nothing you type is sent anywhere. The classifier you build is plain Python you can read line by line.';

export const lessons: AdvancedLessonContent[] = [
  {
    week: 73,
    platform: 'data-ai',
    activityLabel: 'Python Lab: a rule-based message classifier with a recorded accuracy, then a sort of AI, ML and deep-learning systems',
    hook: 'A spam filter, a film recommendation and a voice assistant are all called “AI”. But some follow rules a person wrote, and some learned from millions of examples. Which is which?',
    explain: [
      'Artificial intelligence (AI) is the broad goal: machines doing tasks that normally need human intelligence, such as recognising speech or making a decision.',
      'A rule-based system follows rules a person wrote: “if the message contains FREE, it is spam”. It is easy to explain, but it breaks when the world changes.',
      'Machine learning (ML) is a part of AI where the computer LEARNS the pattern from labelled examples (training data → model → predictions).',
      'Deep learning is a part of ML that uses large neural networks. It powers image recognition, speech and chatbots, and needs huge amounts of data.',
      'Every AI makes mistakes, sometimes confidently. Knowing its limits (what data it saw, what it predicts, where it fails) is how you build with it responsibly.',
    ],
    vocab: {
      AI: 'The broad goal of machines doing tasks that need intelligence.',
      'Machine learning': 'A part of AI that learns patterns from examples.',
      'Deep learning': 'ML with large neural networks, trained on lots of data.',
      'Training data': 'The labelled examples a model learns from.',
      Prediction: 'The model’s answer for a new example.',
    },
    handsOn: {
      intro: 'Rules, machine learning or deep learning?',
      activity: sort('Sort the systems', 'Sort each system by how it most likely works.', ['Rules written by people', 'Machine learning', 'Deep learning'], [
        ['A thermostat that heats below 19 °C', 0],
        ['A calculator', 0],
        ['A traffic light on a timer', 0],
        ['A video site suggesting what to watch next', 1],
        ['A bank flagging an unusual card payment', 1],
        ['A shop predicting next month’s sales', 1],
        ['A phone unlocking when it recognises your face', 2],
        ['A voice assistant understanding speech', 2],
        ['An app translating a photo of a menu', 2],
      ]),
    },
    environment: pyFile(
      'adv-73-spam-rules',
      'The starter’s single “free” rule scores 10/20 (50%). The finished rules score 14/20 = 70%, and the program lists the 6 spam messages it missed (false negatives) and why rules struggle.',
    ),
    challenge: {
      criteria: [
        '20 labelled example messages (10 spam, 10 not spam).',
        'At least 3 rules (keywords, punctuation, capitals) and a recorded accuracy.',
        'The wrong answers listed and grouped into failure types.',
        'A sentence on how learning from data could do better.',
      ],
      activity: {
        type: 'planner',
        title: 'An AI system I use',
        prompt: 'Your one-page explanation (the PDF assignment). Choose an app or device you use.',
        fields: [
          { label: 'System', hint: 'e.g. music recommendations' },
          { label: 'Data it probably uses', hint: 'What it records or learns from', long: true },
          { label: 'What it predicts', hint: 'Its output' },
          { label: 'Where it might fail', hint: 'Who or what could it get wrong?', long: true },
          { label: 'Rules, ML or deep learning?', hint: 'And why you think so' },
        ],
      },
    },
    debug: {
      intro: 'Each rule fails on a real message. Spot the problem.',
      activity: mc('Where rules fail', 'Choose why each rule makes a mistake.', [
        q('Rule: “contains FREE → spam”. Message: “Is the swimming pool free on Saturday?”', ['Normal messages use the word too (false positive)', 'The rule is too long', 'Python is case-sensitive', 'Nothing is wrong'], 0),
        q('Rule: “contains !!! → spam”. Message: “Verify your password urgently.”', ['Spam without !!! slips through (false negative)', 'The rule blocks too much', 'It crashes', 'It is perfect'], 0),
        q('Spammers start writing “fr.ee”. What happens to the rule?', ['It stops working until someone writes a new rule', 'It learns the new word', 'Nothing changes', 'It blocks every message'], 0),
      ]),
    },
    check: quiz([
      q('How are AI, ML and deep learning related?', ['Deep learning is part of ML, which is part of AI', 'They are three separate fields', 'AI is part of deep learning', 'ML is part of deep learning'], 0),
      q('What does a machine-learning model learn from?', ['Labelled examples (training data)', 'Rules typed by the user', 'The internet, live', 'Nothing'], 0),
      q('Why can an AI give a confident but wrong answer?', ['It only knows patterns in its data, not the truth', 'It is lying on purpose', 'It never makes mistakes', 'Because it is slow'], 0),
    ]),
    extension: 'Add 5 tricky messages of your own. Which rule breaks first?',
    adaptation: AI_LIMITS_NOTE,
  },
  {
    week: 74,
    platform: 'data-ai',
    activityLabel: 'Python Lab: design a dataset with a label, typed features and a bias check',
    hook: 'A model can only learn from the columns you give it. Choose them badly and it learns the wrong thing, or the unfair thing.',
    explain: [
      'Structured data fits in a table: rows (one per example) and columns (one per property). Unstructured data is text, images, audio or video.',
      'The LABEL is what you want to predict (passed: yes/no). FEATURES are the columns used to predict it (study hours, attendance…).',
      'Column types matter: numeric (study_hours), categorical (device: laptop/phone/tablet), boolean (passed: yes/no), text.',
      'An ID column (student S01) is not a feature: it has no pattern and identifies a person.',
      'Bias starts in the data: if one group is barely in the dataset, the model’s results for that group are guesses. Some features (device, postcode) can quietly stand in for family income.',
    ],
    vocab: {
      Label: 'The answer the model predicts.',
      Feature: 'An input column used to make the prediction.',
      'Structured data': 'Data in rows and columns.',
      Categorical: 'A column with a few named groups.',
      Representation: 'How well each group appears in the data.',
    },
    handsOn: {
      intro: 'Structured or unstructured?',
      activity: sort('Kinds of data', 'Sort each example.', ['Structured (a table)', 'Unstructured'], [
        ['A spreadsheet of test marks', 0],
        ['Sensor readings every minute', 0],
        ['A list of products and prices', 0],
        ['Photos of plants', 1],
        ['Voice notes', 1],
        ['Book reviews written by readers', 1],
      ]),
    },
    environment: pyFile(
      'adv-74-dataset-design',
      '“Saved 15 rows to students.csv (7 columns)”, then the label (passed), the 5 features, the type of each column, and a bias check: North 12 (80%), South 3 (20%), with a warning that patterns for South are a guess.',
    ),
    challenge: {
      criteria: ['A clear prediction question.', 'A label and at least 4 features with types.', 'A reason why each feature might matter.', 'One bias or privacy risk named.'],
      activity: {
        type: 'planner',
        title: 'My dataset design',
        prompt: 'Design a dataset for one prediction problem (the PDF assignment).',
        fields: [
          { label: 'Prediction question', hint: 'What will the model predict?' },
          { label: 'Label', hint: 'Column name and type' },
          { label: 'Features', hint: 'Name · type · why it might matter', long: true },
          { label: 'Who might be missing?', hint: 'Representation and bias', long: true },
        ],
      },
    },
    debug: {
      intro: 'Each column choice has a problem. What is it?',
      activity: mc('Bad columns', 'Pick the problem with each column.', [
        q('Feature: “student_name”', ['It identifies a person and carries no useful pattern', 'It is the wrong type', 'It is the label', 'Nothing'], 0),
        q('Feature: “final_mark” to predict “passed”', ['It gives the answer away (passed is decided by the mark)', 'It is too small', 'It is unstructured', 'It is fine'], 0),
        q('90 rows from one school, 3 from another', ['Results for the small group are unreliable', 'This is ideal', 'The model will be faster', 'It doubles the accuracy'], 0),
      ]),
    },
    check: quiz([
      q('In “predict if a plant needs watering”, which is the label?', ['needs_water (yes/no)', 'soil_moisture', 'temperature', 'plant_id'], 0),
      q('Which column is categorical?', ['device: laptop / phone / tablet', 'study_hours: 3.5', 'mark: 72', 'attendance: 91'], 0),
      q('Why can “device” be an unfair feature?', ['It may mostly measure family income', 'It is too long', 'It is a number', 'It is never unfair'], 0),
    ]),
    adaptation: SAMPLE_DATA_NOTE,
  },
  {
    week: 75,
    platform: 'data-ai',
    activityLabel: 'Python Lab: audit a selection dataset for bias and privacy, then apply a responsible-AI checklist',
    hook: 'A coding club picked its members with a “simple rule”. Nobody meant to be unfair. The data shows something else.',
    explain: [
      'Bias in AI means the system treats some groups unfairly, usually because the data or the rule reflects an unfair past.',
      'Proxy features: a column that looks neutral (owns a laptop, postcode) can stand in for income, background or a protected characteristic.',
      'Compare outcomes by group: the selection rate (selected ÷ total) for each group shows whether a rule treats groups evenly.',
      'Privacy: collect only what you need, remove names and addresses, ask for consent, and keep data safe. Personal data needs an adult’s and the school’s rules.',
      'Responsible AI checklist: Is it fair? Is the data private? Can the decision be explained? Can a human review it? Who is accountable?',
    ],
    vocab: {
      Bias: 'Unfair treatment of a group, often learned from data.',
      'Proxy feature': 'A column that indirectly stands for something sensitive.',
      'Selection rate': 'The share of a group that gets a positive result.',
      Consent: 'Permission given knowingly and freely.',
      'Human in the loop': 'A person checks or can override the AI’s decision.',
    },
    handsOn: {
      intro: 'Match each responsible-AI question to its meaning.',
      activity: match('Responsible-AI checklist', 'Match the principle to the question.', [
        ['Fairness', 'Does it treat every group evenly?'],
        ['Privacy', 'Do we collect only what we need, with consent?'],
        ['Transparency', 'Can we explain why it decided?'],
        ['Accountability', 'Who is responsible when it is wrong?'],
        ['Human oversight', 'Can a person review and override it?'],
      ]),
    },
    environment: pyFile(
      'adv-75-bias-audit',
      'Representation by school, gender and laptop; 3 columns to remove for privacy; selection rates (North 88%, South 25%, no laptop 0% despite the highest marks); the finding and 5 recommendations.',
    ),
    challenge: {
      criteria: ['The checklist applied to your capstone idea.', '3 risks named.', 'A way to reduce each risk.', 'Who checks the system’s decisions.'],
      activity: checklist('Responsible-AI checklist for my capstone idea', 'Tick each item only when you have written your answer in your notes.', [
        'I know exactly what data my idea needs, and nothing more.',
        'No names, addresses, photos or contact details are collected.',
        'People are asked for consent and can say no.',
        'I checked which groups might be under-represented.',
        'I checked for proxy features such as postcode or device.',
        'I can explain each prediction in plain words.',
        'A human can review and override the result.',
        'I wrote 3 risks and how I will reduce each one.',
      ]),
    },
    debug: {
      intro: 'True or false?',
      activity: tf('Bias myths', 'Decide whether each statement is true.', [
        ['If the code has no bias, the model cannot be biased.', false, 'Bias usually comes from the data, not the code.'],
        ['Removing the gender column always removes gender bias.', false, 'Other columns can act as proxies.'],
        ['Comparing outcomes by group can reveal unfairness.', true],
        ['More data from an under-represented group can help.', true],
        ['Anonymous data can still be personal if it can identify someone.', true],
      ]),
    },
    check: quiz([
      q('What is a proxy feature?', ['A column that indirectly stands for something sensitive', 'A fake column', 'The label', 'A backup copy'], 0),
      q('Selection rate for a group =', ['selected in the group ÷ total in the group', 'selected ÷ everyone', 'total ÷ selected', 'the average mark'], 0),
      q('Which is the best privacy choice?', ['Collect only the columns you need, without names', 'Collect everything in case it is useful', 'Share the data online', 'Keep names for convenience'], 0),
    ]),
    adaptation: SAMPLE_DATA_NOTE,
  },
  {
    week: 76,
    platform: 'data-ai',
    activityLabel: 'Project: build your own anonymous survey dataset, test it for errors and write a data dictionary',
    hook: 'Real data is never clean. Your first dataset will have typos, missing answers and double submissions, and finding them is the project.',
    explain: [
      'Start with a question and a hypothesis: “Do students who sleep more feel more focused?” → “more sleep, higher focus”.',
      'Design the survey so every answer fits a column: number ranges, fixed choices, no free text where a choice works.',
      'Consent and privacy: say what the data is for, keep it anonymous, let people skip questions, and ask an adult before collecting anything.',
      'Test the data like code: look for missing values, impossible values and duplicates before you trust a single average.',
      'A data dictionary explains every column: name, type, meaning and allowed values. Without one, nobody (including future you) can use the data.',
    ],
    vocab: {
      Hypothesis: 'A prediction you can test with data.',
      'Data dictionary': 'A table describing every column.',
      Duplicate: 'The same record entered twice.',
      'Derived column': 'A new column calculated from existing ones.',
    },
    handsOn: {
      intro: 'Put the dataset project in order.',
      activity: order('Dataset project steps', 'Drag the steps into order.', [
        'Write the question and hypothesis',
        'Design survey questions with fixed answer types',
        'Get consent and collect anonymous answers',
        'Check for missing, impossible and duplicate values',
        'Clean the data and add a derived column',
        'Write the data dictionary and a first observation',
      ]),
    },
    environment: pyFile(
      'adv-76-survey-dataset',
      '33 SAMPLE responses loaded; the checks find 1 missing (R32), 1 impossible (R31 slept 25 h) and 1 duplicate (R05); 30 clean rows, a data dictionary, and average focus by sleep band (1.3, 2.4, 3.2).',
    ),
    challenge: {
      criteria: ['20–50 anonymous rows (sample or real, collected with consent).', 'Missing, impossible and duplicate checks with results.', 'A derived column.', 'A complete data dictionary and one observation.'],
      activity: {
        type: 'planner',
        title: 'My dataset project',
        prompt: 'Record your project as you go.',
        fields: [
          { label: 'Question and hypothesis', hint: 'What do you expect, and why?' },
          { label: 'Survey questions', hint: 'Each with its answer type', long: true },
          { label: 'Consent note', hint: 'What you told people' },
          { label: 'Data problems found', hint: 'Missing · impossible · duplicates', long: true },
          { label: 'Data dictionary', hint: 'column · type · meaning', long: true },
          { label: 'First observation', hint: 'Does the data support the hypothesis?' },
        ],
      },
    },
    debug: {
      intro: 'Which survey question would give messy data?',
      activity: mc('Better survey questions', 'Pick the question that gives clean, usable data.', [
        q('Sleep', ['Hours of sleep on a school night (number, 0–16)', 'How do you sleep?', 'Tell us about your sleep', 'Sleep good?'], 0),
        q('Screen time', ['Choose: none / under 30 min / 30–60 min / over 1 hour', 'Screens?', 'Write anything about screens', 'Your phone number'], 0),
      ]),
    },
    check: quiz([
      q('Sleep = 25 hours. What kind of problem is it?', ['An impossible value', 'A duplicate', 'A missing value', 'A derived column'], 0),
      q('Why keep survey answers anonymous?', ['To protect people’s privacy', 'To make the file smaller', 'Because Python needs it', 'It does not matter'], 0),
      q('What does a data dictionary describe?', ['Every column: name, type, meaning, allowed values', 'Every row', 'The chart colours', 'Python keywords'], 0),
    ]),
    adaptation: SAMPLE_DATA_NOTE,
  },
  {
    week: 77,
    platform: 'data-ai',
    activityLabel: 'Python Lab: DataFrame ideas (shape, describe, filter, groupby, sort) on a 60-student sample dataset',
    hook: 'Data scientists answer questions like “which group did best?” in one line of pandas. Today you learn what that one line really does.',
    explain: [
      'A DataFrame is a table: rows are records, columns are named fields. In plain Python it is a list of dictionaries.',
      'Inspect first: shape (rows, columns), the first rows (head), and a summary of each numeric column (describe: count, mean, min, max).',
      'Filter rows: df[df["mark"] > 60] keeps only rows that match a condition: a list comprehension does the same.',
      'Group and summarise: df.groupby("school")["mark"].mean() splits rows into groups and averages each group.',
      'Sort and rank: df.sort_values("mark", ascending=False).head(5) gives the top 5.',
    ],
    vocab: {
      DataFrame: 'A table of rows and named columns (pandas).',
      Filter: 'Keep only the rows that match a condition.',
      Groupby: 'Split rows into groups and summarise each one.',
      Shape: 'The number of rows and columns.',
    },
    handsOn: {
      intro: 'Match the pandas line to what it does.',
      activity: match('pandas in plain words', 'Match each line to its meaning.', [
        ['df.shape', 'How many rows and columns'],
        ['df.head()', 'Show the first 5 rows'],
        ['df["mark"].describe()', 'Count, mean, min and max of the marks'],
        ['df[df["mark"] > 60]', 'Only the rows with a mark above 60'],
        ['df.groupby("school")["mark"].mean()', 'Average mark for each school'],
        ['df.sort_values("mark", ascending=False)', 'Rows from the highest mark down'],
      ]),
    },
    environment: pyFile(
      'adv-77-pandas-analysis',
      '“shape: (60, 8)”, the first rows, “mark: count 60, mean 60.5, min 31, max 92”, “32 students scored above the average of 60.5”, North 59.9 (n=46) and South 62.4 (n=14), the top 5 (S59 92 … S14 83) and 3 findings.',
    ),
    challenge: {
      criteria: ['5 questions answered with filter, sort and groupby.', 'Each answer written as a sentence with the number.', 'Group sizes (n) reported next to group averages.', 'One finding you would check with more data.'],
    },
    debug: {
      intro: 'Each answer is misleading. Why?',
      activity: mc('Read results carefully', 'Choose the problem.', [
        q('“South students are better: 62.4 vs 59.9.” South has 14 students, North 46.', ['The group is small and the gap is small, so it may be chance', 'The maths is wrong', 'South is bigger', 'Nothing'], 0),
        q('Filtering mark > 60 when the question was “at least 60”.', ['Students with exactly 60 are left out: use >=', 'It is the same', 'It crashes', 'It sorts the data'], 0),
      ]),
    },
    check: quiz([
      q('Which line gives the average mark per school?', ['df.groupby("school")["mark"].mean()', 'df.sort_values("school")', 'df.shape', 'df.head()'], 0),
      q('What is df.shape for 60 rows and 8 columns?', ['(60, 8)', '(8, 60)', '480', '[60]'], 0),
      q('Why report n next to a group average?', ['Small groups give less reliable averages', 'It looks nicer', 'pandas needs it', 'It changes the mean'], 0),
    ]),
    adaptation: PANDAS_ADAPTATION,
  },
  {
    week: 78,
    platform: 'data-ai',
    activityLabel: 'Python Lab: clean a messy dataset step by step with a change log',
    hook: 'If 920 is in the mark column, your average is wrong before you write a single chart. Cleaning is most of a data scientist’s job.',
    explain: [
      'Common problems: missing values, inconsistent text (“north”, “ NORTH ”), wrong types (“64%”), duplicates and impossible values (a mark of 920).',
      'Find before you fix: count missing values per column and look at the unique values of text columns.',
      'Every fix is a decision: fill a missing number with the median, drop rows without a label, or keep them and flag them. Write down why.',
      'Outliers are not always errors: a real 99 is fine, an impossible 920 is not. Check against the allowed range.',
      'Keep a change log and compare summary statistics before and after cleaning, so anyone can repeat and check your work.',
    ],
    vocab: {
      'Missing value': 'An empty cell (NaN in pandas).',
      Outlier: 'A value far from the others; maybe real, maybe an error.',
      Impute: 'Fill a missing value with an estimate, like the median.',
      'Change log': 'A list of every cleaning decision.',
    },
    handsOn: {
      intro: 'Match each problem to its usual fix.',
      activity: match('Cleaning fixes', 'Match the problem to the fix.', [
        ['“north”, “NORTH”, “ North ”', 'Strip spaces and use one capitalisation'],
        ['“64%” in a number column', 'Remove the % and convert to a number'],
        ['The same row twice', 'Drop the duplicate'],
        ['A mark of 920 (allowed 0–100)', 'Treat as missing and log it'],
        ['Missing study hours', 'Fill with the median and log it'],
      ]),
    },
    environment: pyFile(
      'adv-78-cleaning',
      '13 rows loaded with 1 missing study_hours and 1 missing mark; a change log of 11 decisions (school names, “64%”, a duplicate, impossible 920 and −1, two median fills, dropped S04 and S08); “Saved clean.csv: 10 rows … mean mark 64.5”.',
    ),
    challenge: {
      criteria: ['Every problem found and counted before fixing.', 'Each fix in the change log with a reason.', 'Summary statistics before and after cleaning.', 'The clean file saved.'],
    },
    debug: {
      intro: 'This cleaning step has a bug.',
      activity: bug('Duplicates survive', 'Why are duplicates never removed?', [
        'seen = set()',
        'unique = []',
        'for r in rows:',
        '    key = tuple(r.values())',
        '    if key in seen:',
        '        continue',
        '    unique.append(r)',
      ], 6, ['Add seen.add(key) before unique.append(r)', 'Change continue to break', 'Use a list instead of a set', 'Remove the if'], 'Nothing is ever added to seen, so “key in seen” is always False. Add seen.add(key).', true),
    },
    check: quiz([
      q('Why fill missing hours with the median, not the mean?', ['The median is not pulled by extreme values', 'It is always bigger', 'pandas requires it', 'It is faster'], 0),
      q('Should you delete every outlier?', ['No: only values that are impossible or proven wrong', 'Yes, always', 'Only the low ones', 'Only in pandas'], 0),
      q('Why keep a change log?', ['So others can check and repeat the cleaning', 'To make the file bigger', 'It is required by Python', 'To hide changes'], 0),
    ]),
    adaptation: PANDAS_ADAPTATION,
  },
  {
    week: 79,
    platform: 'data-ai',
    activityLabel: 'Python Lab: exploratory data analysis with mean, median, standard deviation, correlation and text charts',
    hook: 'Two classes can both average 60 and be completely different. Statistics and charts show the shape of the data, not just its middle.',
    explain: [
      'Centre: the mean is the average; the median is the middle value. One extreme value pulls the mean but barely moves the median.',
      'Spread: the range (min to max) and the standard deviation (the typical distance from the mean).',
      'Distribution: a histogram counts how many values fall in each bin. Comparison: a bar chart. Relationship: a scatter plot. Trend over time: a line chart.',
      'Correlation runs from −1 to +1: near +1, both rise together; near −1, one falls as the other rises; near 0, no straight-line link.',
      'Correlation is not causation: two things moving together does not prove one causes the other.',
    ],
    vocab: {
      Median: 'The middle value when sorted.',
      'Standard deviation': 'The typical distance of values from the mean.',
      Histogram: 'A chart of how many values fall in each range.',
      Correlation: 'How strongly two columns move together (−1 to +1).',
      Causation: 'One thing actually causing another.',
    },
    handsOn: {
      intro: 'Which chart answers each question?',
      activity: match('Choose the chart', 'Match the question to the best chart.', [
        ['How are the marks spread out?', 'Histogram'],
        ['Which school has the higher average?', 'Bar chart'],
        ['Do more study hours go with higher marks?', 'Scatter plot'],
        ['How did attendance change month by month?', 'Line chart'],
      ]),
    },
    environment: pyFile(
      'adv-79-eda',
      'marks: mean 60.5, median 62.0; pocket money mean 13.1 vs median 8.0; standard deviation 16.1; a text histogram (50–69 is the busiest); correlations +0.75 (study hours) and −0.29 (screen time); a text scatter plot; 3 insights and a causation warning.',
    ),
    challenge: {
      criteria: ['4 charts on a dataset of your choice.', 'One-sentence insight under each chart.', 'Mean and median compared for one column.', 'A causation warning where it applies.'],
    },
    debug: {
      intro: 'Is the conclusion justified?',
      activity: tf('Reading correlation', 'Decide whether each conclusion is justified.', [
        ['Correlation +0.75 means study hours and marks rise together in this data.', true],
        ['Correlation +0.75 proves studying causes higher marks.', false, 'It suggests a link; other factors could explain it.'],
        ['Correlation −0.29 is a weak negative link.', true],
        ['Correlation 0 means the columns are identical.', false, '0 means no straight-line relationship.'],
      ]),
    },
    check: quiz([
      q('Pocket money: 5, 6, 8, 10, 60. Which describes a typical student best?', ['The median (8)', 'The mean (17.8)', 'The maximum (60)', 'The range'], 0),
      q('A big standard deviation means…', ['the values are spread out', 'the mean is large', 'there is no data', 'the values are equal'], 0),
      q('Ice-cream sales and sunburn are correlated. Most likely reason?', ['Hot sunny weather causes both', 'Ice cream causes sunburn', 'Sunburn causes ice cream', 'Pure chance'], 0),
    ]),
    adaptation: PANDAS_ADAPTATION,
  },
  {
    week: 80,
    platform: 'data-ai',
    activityLabel: 'Project: a data story that answers three questions with evidence, a conclusion and its limits',
    hook: 'Numbers do not speak for themselves. A data story leads the audience from a question to evidence to an honest conclusion.',
    explain: [
      'A data story has a question, evidence (statistics and charts), a conclusion and limitations.',
      'Choose 3 focused questions you can answer with the columns you have.',
      'Verify by hand: recompute at least 5 numbers yourself so you trust the code’s output.',
      'Report group sizes (n): a 100% pass rate from 2 students is not evidence.',
      'End with limitations and next questions: what you could not answer and what data would help.',
    ],
    vocab: {
      'Data story': 'A clear argument from question to evidence to conclusion.',
      Evidence: 'Numbers and charts that support a claim.',
      Limitation: 'A reason the conclusion might not hold.',
    },
    handsOn: {
      intro: 'Put a data story in order.',
      activity: order('Story structure', 'Drag into order.', ['Question', 'About the data (source, size, cleaning)', 'Evidence: statistics and charts', 'Conclusion', 'Limitations and next questions']),
    },
    environment: pyFile(
      'adv-80-data-story',
      '“DATA STORY: What helps students pass?” with pass rates by practice band (45%, 50%, 67%), average mark by attendance band (55.8, 59.0, 67.0), correlations (study_hours +0.75 strongest), 5 hand-check numbers, a conclusion and limitations.',
    ),
    challenge: {
      criteria: ['3 questions, each answered with a statistic or chart.', '5 numbers verified by hand.', 'A clear conclusion.', 'Limitations and next questions, presented in 3 minutes.'],
      activity: {
        type: 'planner',
        title: 'My data story',
        prompt: 'Plan your 3-minute presentation.',
        fields: [
          { label: 'Main question', hint: 'One sentence' },
          { label: 'About the data', hint: 'Source, rows, cleaning' },
          { label: 'Evidence', hint: '3 findings with numbers', long: true },
          { label: 'Conclusion', hint: 'What the data supports' },
          { label: 'Limitations and next questions', hint: 'Be honest', long: true },
        ],
      },
    },
    debug: {
      intro: 'Which claim is honest?',
      activity: mc('Honest claims', 'Pick the most honest sentence.', [
        q('Practice 7–10 quizzes: 67% pass (n=24); 0–3: 45% (n=20).', ['Students who did more practice quizzes passed more often in this sample.', 'Practice quizzes guarantee a pass.', 'Quizzes double your mark.', 'Everyone should do 10 quizzes or fail.'], 0),
        q('Average mark 67 at 90–100% attendance vs 55.8 at 70–79%.', ['Higher attendance went with higher marks in this invented data.', 'Attendance causes a 12-mark rise.', 'Low attendance students are lazy.', 'Attendance does not matter.'], 0),
      ]),
    },
    check: quiz([
      q('Why recompute some numbers by hand?', ['To check the code gives correct results', 'To slow down', 'Because Python is unreliable', 'To change the data'], 0),
      q('Which belongs in “limitations”?', ['The data is invented and the groups are small', 'The title', 'The best chart', 'Your name'], 0),
    ]),
    adaptation: PANDAS_ADAPTATION,
  },
  {
    week: 81,
    platform: 'data-ai',
    activityLabel: 'k-NN lab and Python Lab: supervised learning with a train/test split and k-nearest neighbours built from scratch',
    hook: 'To guess if a new student will pass, look at the students most like them. That simple idea is a real machine-learning algorithm.',
    explain: [
      'Supervised learning: learn from examples that have the answer (the label), then predict the label for new examples.',
      'Split the data: the model learns from the TRAINING set and is judged on the TEST set, which it has never seen. This measures real performance.',
      'k-nearest neighbours (k-NN): to classify a new point, find the k closest training points (straight-line distance) and take a majority vote.',
      'k matters: k = 1 copies the single nearest point and is easily fooled by noise; a large k smooths too much. Use odd k for two classes to avoid ties.',
      'Accuracy = correct predictions ÷ all predictions, measured on the test set.',
    ],
    vocab: {
      'Supervised learning': 'Learning from examples that include the answer.',
      'Training set': 'Rows the model learns from.',
      'Test set': 'Rows kept back to measure the model honestly.',
      'k-NN': 'Predict from the k most similar training examples.',
      Accuracy: 'Correct predictions ÷ all predictions.',
    },
    handsOn: {
      intro: 'Click each question point: the lab finds its k nearest neighbours for real. Predict the label first. (Sample data: invented students.)',
      activity: {
        type: 'knn-lab',
        title: 'k-nearest neighbours',
        prompt: 'Each dot is an invented student: study hours per week (across) and practice quizzes (up). Predict pass or fail for each question point, then check.',
        xLabel: 'Study hours per week',
        yLabel: 'Practice quizzes',
        xMax: 6,
        yMax: 10,
        points: [
          { x: 0.8, y: 1, label: 'fail' },
          { x: 1.2, y: 3, label: 'fail' },
          { x: 1.5, y: 2, label: 'fail' },
          { x: 2.0, y: 4, label: 'fail' },
          { x: 2.2, y: 1, label: 'fail' },
          { x: 1.0, y: 6, label: 'fail' },
          { x: 2.6, y: 7, label: 'pass' },
          { x: 2.8, y: 3, label: 'fail' },
          { x: 3.4, y: 5, label: 'pass' },
          { x: 3.8, y: 2, label: 'pass' },
          { x: 4.0, y: 8, label: 'pass' },
          { x: 4.5, y: 4, label: 'pass' },
          { x: 4.8, y: 9, label: 'pass' },
          { x: 5.2, y: 6, label: 'pass' },
          { x: 5.6, y: 3, label: 'pass' },
          { x: 3.0, y: 9, label: 'pass' },
        ],
        tasks: [
          { x: 1.4, y: 2.5, k: 3 },
          { x: 4.6, y: 7, k: 3 },
          { x: 2.9, y: 4.5, k: 5 },
        ],
      },
    },
    environment: pyFile(
      'adv-81-knn',
      '“train 48 rows, test 12 rows”, distance (1, 2)→(4, 6) = 5.0, then a table for k = 1, 3, 5, 9: k = 1 scores 100% on train but 83% on test; k = 3 scores 92% on test. A new student (4.5 h, 7 quizzes) → passed? yes.',
    ),
    challenge: {
      criteria: ['k-NN trained on your Month 19 dataset (or the sample).', 'Train and test accuracy for 3 values of k.', 'A paragraph comparing them.', 'Why k = 1 is perfect on the training set.'],
    },
    debug: {
      intro: 'Fill the gaps in predict().',
      activity: fill(
        'Complete k-NN',
        'Choose the missing lines.',
        ['def predict(point, k):', null, '    votes = Counter(y_train[i] for i in nearest)', null],
        ['    nearest = sorted(range(len(X_train)), key=lambda i: distance(point, X_train[i]))[:k]', '    return votes.most_common(1)[0][0]'],
        ['    nearest = X_train[:k]', '    return votes[0]', '    nearest = sorted(X_test)[:k]'],
        true,
      ),
    },
    check: quiz([
      q('Why keep a test set the model never sees?', ['To measure how well it works on new data', 'To make training faster', 'To have spare data', 'Python needs it'], 0),
      q('k = 1 gets 100% on training rows. Why?', ['Each training point is its own nearest neighbour', 'It is the best model', 'The test set is easy', 'It is a bug'], 0),
      q('Why choose an odd k for two classes?', ['To avoid tied votes', 'It is faster', 'Even numbers crash', 'It is tradition'], 0),
    ]),
    adaptation: ML_ADAPTATION,
  },
  {
    week: 82,
    platform: 'data-ai',
    activityLabel: 'Python Lab: k-means clustering from scratch with feature scaling and an elbow check',
    hook: 'Sometimes nobody has labelled the data. Can a machine still find the groups hiding in it?',
    explain: [
      'Unsupervised learning finds structure in data WITHOUT labels. Clustering groups similar rows together.',
      'k-means: choose k starting centres, assign each point to its nearest centre, move each centre to the mean of its points, and repeat until nothing changes.',
      'Scale features first: marks (0–100) would dominate hours (0–7) in the distance. Standardising puts every feature on the same scale.',
      'Choose k with the elbow method: total distance to the centres always falls as k grows; pick the k where it stops falling fast.',
      'Interpret clusters in the original units and name them yourself. The algorithm finds groups; it does not know what they mean.',
    ],
    vocab: {
      'Unsupervised learning': 'Finding patterns without labels.',
      Cluster: 'A group of similar rows.',
      Centroid: 'The centre (mean) of a cluster.',
      Scaling: 'Putting features on comparable ranges.',
      Elbow: 'The k where adding clusters stops helping much.',
    },
    handsOn: {
      intro: 'Put one round of k-means in order.',
      activity: order('k-means', 'Drag the steps into order.', ['Scale the features', 'Pick k starting centres', 'Assign each point to its nearest centre', 'Move each centre to the mean of its points', 'Repeat until the groups stop changing', 'Describe and name each cluster']),
    },
    environment: pyFile(
      'adv-82-kmeans',
      'An elbow table for k = 1–5 (177.0, 99.7, 76.9, 58.6, 53.3), then 3 clusters in original units: High screen time (n=19, mark 46), Low study time (n=11, mark 52) and High achievers (n=30, mark 73), with a reminder that the names are our interpretation.',
    ),
    challenge: {
      criteria: ['A dataset of your choice clustered.', '3 values of k tested.', 'Your final k justified with the elbow and with meaning.', 'Each cluster described and named.'],
    },
    debug: {
      intro: 'True or false?',
      activity: tf('Clustering claims', 'Decide whether each claim is true.', [
        ['k-means needs labelled data.', false, 'It is unsupervised.'],
        ['Without scaling, the column with the biggest numbers dominates.', true],
        ['The algorithm names the clusters for you.', false, 'People interpret and name them.'],
        ['A bigger k always gives a lower total distance.', true],
        ['So the biggest k is always best.', false, 'Too many clusters stop being meaningful.'],
      ]),
    },
    check: quiz([
      q('Supervised vs unsupervised: what is different?', ['Supervised data has labels; unsupervised does not', 'Unsupervised is faster', 'They are the same', 'Supervised has no data'], 0),
      q('What does a centroid represent?', ['The average position of a cluster', 'The first point', 'The label', 'An outlier'], 0),
      q('Where might clustering be useful?', ['Grouping shoppers with similar habits', 'Predicting exact temperature', 'Sorting names', 'Adding numbers'], 0),
    ]),
    adaptation: ML_ADAPTATION,
  },
  {
    week: 83,
    platform: 'revision',
    activityLabel: 'ML Foundations Lab: debug a pipeline that claims 100% accuracy (leakage, misaligned labels, no scaling, testing on training data, k = 1)',
    hook: 'The pipeline says 100% accuracy. In machine learning, a perfect score is a warning sign, not a celebration.',
    explain: [
      'Data leakage: a feature that gives the answer away (here, the mark decides “passed”). The score looks perfect and means nothing.',
      'Keep rows and labels together: sorting the labels separately silently pairs every row with the wrong answer.',
      'Scale features before using distances, and compute the scaling from the training rows only.',
      'Evaluate on the TEST rows. Scoring on the training rows measures memory, not learning.',
      'Fix one thing at a time and re-run, so you know which fix changed what.',
    ],
    vocab: {
      'Data leakage': 'Information about the answer sneaking into the features.',
      Pipeline: 'The steps from raw data to evaluated model.',
      Memorising: 'Doing well on seen data but not on new data.',
    },
    handsOn: {
      intro: 'Match each warning sign to the mistake it suggests.',
      activity: match('Warning signs', 'Match.', [
        ['Accuracy is exactly 100%', 'Leakage or testing on training data'],
        ['Results change wildly after sorting a column', 'Labels no longer line up with rows'],
        ['One feature decides every distance', 'Features are not scaled'],
        ['Train 100%, test 70%', 'Overfitting'],
      ]),
    },
    environment: pyFile(
      'adv-83-pipeline-debug',
      'The broken starter prints “accuracy: 100%”. The fixed pipeline prints train and test accuracy for k = 1, 3, 5, 7 (test 83–92%) and explains each of the 5 fixes in comments.',
    ),
    challenge: {
      criteria: ['All 5 mistakes found.', 'Each fix explained in a comment.', 'Test accuracy reported honestly.', 'The ML workflow explained in order.'],
      activity: order('The ML workflow', 'Put the workflow in order.', ['Question and data', 'Clean and explore', 'Choose features and label (no leakage)', 'Split into train and test', 'Scale using the training rows', 'Train the model', 'Evaluate on the test rows', 'Improve and repeat']),
    },
    debug: {
      intro: 'Find the leaking line.',
      activity: bug('Leakage', 'Which line makes the model cheat when predicting “passed” (mark ≥ 60)?', [
        'FEATURES = ["study_hours", "attendance", "mark"]',
        'X = [[r[f] for f in FEATURES] for r in df]',
        'y = [r["passed"] for r in df]',
        'model = train(X, y)',
      ], 0, ['Remove "mark" from FEATURES', 'Rename X', 'Use a bigger k', 'Sort y'], '“passed” is decided by the mark, so the mark gives the answer away.', true),
    },
    check: quiz([
      q('Why is sorting y on its own a bug?', ['Each row is no longer paired with its own label', 'Sorting is slow', 'y must be numbers', 'It is not a bug'], 0),
      q('Where should the scaler’s mean and SD come from?', ['The training rows only', 'The test rows', 'All rows including test', 'Random numbers'], 0),
    ]),
    adaptation: ML_ADAPTATION,
  },
  {
    week: 84,
    platform: 'revision',
    activityLabel: 'Checkpoint 6: clean, explore and model a supplied dataset; fix a wrong data type and a leakage bug',
    hook: 'Checkpoint 6 checks the whole workflow: data in, charts out, a model trained and its result explained honestly.',
    explain: [
      'Theory review: AI vs ML vs deep learning with examples; features, labels and bias; the train/test split; what k-means does.',
      'Practical test: clean a supplied dataset, explore it with 2 charts and train a k-NN model.',
      'Debugging task: values read from a CSV are text. "5.5" > "4" happens to work, but "10.5" > "4" is False, because text compares letter by letter. Convert to numbers first.',
      'Live challenge: interpret a chart and a model’s accuracy, and explain what you would do next.',
    ],
    vocab: {
      'Data type': 'Whether a value is text, a number, a boolean…',
      Interpretation: 'Explaining what a result means and what it does not.',
    },
    handsOn: {
      intro: 'Theory review: true or false?',
      activity: tf('Months 19–21 review', 'Decide whether each statement is true.', [
        ['Deep learning is a kind of machine learning.', true],
        ['The label is a feature the model uses as input.', false, 'The label is the answer to predict.'],
        ['The test set must be kept apart from training.', true],
        ['k-means needs labels.', false],
        ['A feature can be biased even if it looks neutral.', true],
      ]),
    },
    environment: pyFile(
      'adv-84-checkpoint',
      'The starter counts 23 hard workers (text comparison) and claims 100% accuracy. The fixed program counts 22, draws 2 text charts (pass rate by practice, study-hours histogram) and reports k-NN test accuracy 92% (k = 3) and 75% (k = 5) without the leaking mark column.',
    ),
    challenge: {
      criteria: ['The wrong data type fixed and explained.', 'The leakage fixed and explained.', '2 charts with an insight each.', 'k-NN accuracy interpreted with a next step.'],
      activity: rubric('Checkpoint 6 rubric', [
        ['Concept understanding', 20],
        ['Data handling', 20],
        ['Model workflow', 20],
        ['Interpretation', 20],
        ['Code quality', 10],
        ['Communication', 10],
      ]),
    },
    debug: {
      intro: 'Why does this comparison give the wrong answer?',
      activity: mc('Text vs numbers', 'Choose the explanation.', [
        q('"10.5" > "4" is False in Python. Why?', ['Strings compare character by character: "1" comes before "4"', 'Python cannot compare decimals', '10.5 is smaller than 4', 'It is a Python bug'], 0),
        q('The fix?', ['Convert with float() before comparing', 'Add quotes', 'Use == instead', 'Sort the list'], 0),
      ]),
    },
    check: quiz([
      q('Test accuracy 92% with k = 3 and 75% with k = 5 on 12 test rows. Best next step?', ['Collect more data or repeat with several splits before choosing', 'Always use k = 3', 'Report 100%', 'Stop: the model is perfect'], 0),
      q('Which feature leaks the answer to “passed” (mark ≥ 60)?', ['mark', 'study_hours', 'practice', 'school'], 0),
      q('What does a train/test split protect against?', ['Fooling yourself with a memorised score', 'Viruses', 'Slow code', 'Missing values'], 0),
    ]),
    adaptation: ML_ADAPTATION,
  },
];
