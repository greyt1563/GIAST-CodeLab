/**
 * Core curriculum types for GIAST CodeLab.
 * Curriculum data lives in /content; this file only describes its shape.
 */
import type { Activity } from '../activities/types';

export type CourseId = 'logic-bloom' | 'young-innovators' | 'foundation' | 'advanced';

/** The kind of practice environment a lesson uses. Drives curriculum sequence tests. */
export type LessonPlatform =
  | 'unplugged-digital' // unplugged ideas practised with on-screen activities
  | 'scratch'
  | 'scratch-pen'
  | 'simulation'
  | 'ai-literacy'
  | 'engineering'
  | 'python' // in-browser Python Lab (Pyodide) with the browser turtle
  | 'tech-explorers'
  | 'capstone-scratch'
  // Foundation Program (ages 10–12)
  | 'computer-basics' // how computers work, binary, languages (no coding needed)
  | 'python-gui' // Python Lab with the CodeLab Browser GUI (Tkinter-style)
  | 'dev-tools' // VS Code and Git/GitHub concepts, practised in the browser
  | 'capstone-tools' // local image and file tools built in the browser
  | 'revision' // revision, assessment and showcase sessions
  // Advanced Program (ages 13–14)
  | 'web' // Web Lab: sandboxed HTML, CSS and JavaScript
  | 'app' // Web Lab used for application building (state, CRUD, REST)
  | 'product' // product thinking, UX, wireframes and planning tools
  | 'data-ai' // data analysis and machine learning (Python Lab, plain Python)
  | 'capstone'; // AI capstone workspace

export interface Vocab {
  term: string;
  meaning: string;
}

/** Fields extracted from the curriculum PDF week page (see scripts/parse_weeks.py). */
export interface SourceWeek {
  course: CourseId;
  moduleNumber: number;
  moduleNameRaw: string;
  week: number;
  title: string;
  sourcePage: number;
  hook: string | null;
  objectives: string[];
  concepts?: string;
  vocabulary?: string[];
  platform?: string;
  accessibility?: string;
  unplugged?: string;
  guided?: string;
  handsOn?: string;
  challenge?: string;
  output?: string;
  misconception?: string;
  coaching?: string;
  debugging?: string;
  assessment?: string;
  extension?: string;
  nextWeek?: string;
}

export interface ScratchEnvironment {
  kind: 'scratch';
  /** File name in public/assets/starters, or undefined to start from the standard Scratch project. */
  starter?: string;
  /** What the starter contains, in student words. */
  starterNote?: string;
  steps: string[];
  expected: string;
  usesPen?: boolean;
  usesMusic?: boolean;
}

export interface ColabEnvironment {
  kind: 'colab';
  notebook: string; // file name in public/notebooks
  steps: string[];
  expected: string;
}

/** In-browser Python Lab (Pyodide in a Web Worker). Used by Young Innovators Weeks 58–63. */
export interface PythonEnvironment {
  kind: 'python';
  /** Download name for the starter, e.g. yi-58-meet-python.py. */
  file: string;
  /** Runnable starter program loaded into the editor. */
  starter: string;
  /** A possible solution, revealed on request. */
  solution: string;
  /** Optional Google Colab notebook (file name in public/notebooks) for classes that prefer Colab. */
  notebook?: string;
  steps: string[];
  expected: string;
  /** Show the turtle pane before anything is drawn (default true). Foundation lessons hide it. */
  turtle?: boolean;
  /** Example answers for input() prompts, shown to students and used by the automated starter tests. */
  sampleInputs?: string[];
}

export interface WebFile {
  name: string;
  content: string;
}

/** Web Lab: HTML/CSS/JavaScript files run in a sandboxed, isolated preview (Advanced Program). */
export interface WebEnvironment {
  kind: 'web';
  /** Stable save slot suffix and download name, e.g. "adv-25-profile-page". */
  slug: string;
  /** Starter files; index.html is the page that is run. */
  files: WebFile[];
  /** A possible solution, revealed on request. */
  solution: WebFile[];
  steps: string[];
  expected: string;
  /** The lesson uses CodeLab's labelled mock API / simulated server. */
  mockApi?: boolean;
}

export type LessonEnvironment = ScratchEnvironment | ColabEnvironment | PythonEnvironment | WebEnvironment;

/** Student-facing content written for GIAST CodeLab, keyed by course + week. */
/** A code example shown as a formatted code block with Copy Code and Run This (content/code-examples.ts). */
export interface CodeExample {
  title: string;
  language: 'python' | 'html' | 'css' | 'javascript';
  code: string;
  /** Answers to type when the example asks with input(). */
  sampleInputs?: string[];
  /** A short note shown under the example. */
  note?: string;
  /** Uses the CodeLab Browser GUI (tkinter). */
  gui?: boolean;
}

/**
 * Child-facing wording for a lesson, used instead of the PDF/teacher wording
 * in the default (child) view. The original wording stays in "For Teachers".
 * Keyed by lesson id in content/child-view.ts.
 */
export interface ChildOverride {
  hook?: string;
  objectives?: string[];
  explain?: string[];
  vocab?: Record<string, string>;
  guided?: { intro?: string; steps: string[] };
  challengeTask?: string;
  challengeSteps?: string[];
  criteria?: string[];
  debugIntro?: string;
  extension?: string;
  expected?: string;
}

export interface LessonContent {
  week: number;
  platform: LessonPlatform;
  /** Label used in the curriculum mapping, e.g. "Ordering + Scratch workspace". */
  activityLabel: string;
  /** Short, kid-friendly explanation paragraphs. */
  explain: string[];
  /** Meanings for the PDF vocabulary words (and any extra words). */
  vocab: Record<string, string>;
  guided: { intro?: string; steps: string[] };
  handsOn: { intro: string; activity: Activity };
  environment?: LessonEnvironment;
  challenge: { task: string; steps?: string[]; criteria: string[]; activity?: Activity };
  debug: { intro: string; activity: Activity };
  check: Activity;
  extension?: string;
  expected: string;
  /** Overrides for PDF fields that conflict with approved changes. */
  overrides?: Partial<Pick<SourceWeek, 'title' | 'hook' | 'objectives' | 'extension' | 'nextWeek' | 'coaching' | 'misconception'>>;
  /** Description of any GIAST-approved change from the PDF (Part B of the build brief). */
  approvedChange?: string;
  /** Other delivery adaptations made by GIAST CodeLab (e.g. a classroom tool replaced by an in-browser activity). */
  adaptation?: string;
}

/**
 * Student-facing content for one Foundation Program week, written for GIAST CodeLab.
 * Fields left out are filled from the PDF extract (guided demo = live coding or
 * build steps, challenge task = assignment, expected = expected output/outcome).
 */
export interface FoundationLessonContent {
  week: number;
  platform: LessonPlatform;
  activityLabel: string;
  /** One or two sentences that open the lesson. */
  hook: string;
  explain: string[];
  vocab: Record<string, string>;
  guided?: { intro?: string; steps: string[] };
  handsOn: { intro: string; activity: Activity };
  environment?: LessonEnvironment;
  challenge: { task?: string; steps?: string[]; criteria: string[]; activity?: Activity };
  debug: { intro: string; activity: Activity };
  check: Activity;
  extension?: string;
  expected?: string;
  /**
   * Shown to students and teachers when CodeLab teaches a desktop tool in the
   * browser instead (Colab, VS Code, Git/GitHub, pip, Tkinter, Pillow, requests).
   */
  adaptation?: string;
}

/** Foundation Program session types (from the PDF's slide legend). */
export type SessionType = 'standard' | 'project' | 'revision' | 'assessment' | 'showcase';

/** One weekly Foundation session as extracted from Foundation_Program_Presentation.pdf (scripts/extract_foundation.py). */
export interface FoundationSourceWeek {
  grade: number;
  month: number;
  week: number;
  sourcePage: number;
  title: string;
  introLabel: 'Objective' | 'Project Goal' | 'Session Focus' | 'Assessment Focus';
  intro: string;
  concepts?: string[];
  liveCoding?: { problem: string; steps?: string[]; expectedOutput: string };
  guidedPractice?: string[];
  assignment?: string;
  learningOutcome?: string;
  buildSteps?: string[];
  testDebug?: string;
  presentReview?: string;
  revisionTopics?: string[];
  practiceProblems?: string[];
  codingChallenges?: string[];
  mockReview?: string;
  theoryReview?: string[];
  practicalTest?: string;
  liveChallenge?: string;
  quizQuestions?: string[];
  rubric?: string;
  finalSubmission?: string;
}

/** The class-session plan shown on every Foundation lesson page. */
export interface FoundationSession extends Omit<FoundationSourceWeek, 'week' | 'sourcePage' | 'title'> {
  type: SessionType;
  /** Suggested split of the 2-hour class (always 120 minutes). */
  timePlan: { part: string; minutes: number }[];
  /** Month label used for navigation, e.g. "Month 1: How computers think". */
  monthName: string;
}

/** Advanced Program session types, as named on each PDF slide. */
export type AdvancedSessionType = 'class' | 'project' | 'revision' | 'assessment';

/** One weekly Advanced Program session as extracted from the PDF (scripts/extract_advanced.py). */
export interface AdvancedSourceWeek {
  module: number;
  month: number;
  monthName: string;
  week: number;
  type: AdvancedSessionType;
  sourcePage: number;
  title: string;
  objective?: string;
  whyItMatters?: string;
  concepts?: string[];
  guidedPractice?: string[];
  liveCoding?: { problem: string; steps: string[]; expectedOutput: string };
  assignment?: string;
  learningOutcome: string;
  projectGoal?: string;
  plan?: string[];
  build?: string[];
  testDebug?: string[];
  improve?: string;
  present?: string;
  revisionTopics?: string[];
  practiceProblems?: string[];
  codingChallenges?: string[];
  mockReview?: string[];
  assessmentFocus?: string;
  theoryReview?: string[];
  practicalTest?: string;
  liveChallenge?: string;
  debuggingTask?: string;
  rubric?: { criterion: string; weight: number }[];
}

/** The PDF session plan shown on every Advanced Program lesson page. */
export interface AdvancedSession extends Omit<AdvancedSourceWeek, 'week' | 'sourcePage' | 'title'> {
  timePlan: { part: string; minutes: number }[];
}

/** Student-facing content for one Advanced Program week, written for GIAST CodeLab. */
export interface AdvancedLessonContent {
  week: number;
  platform: LessonPlatform;
  activityLabel: string;
  hook: string;
  explain: string[];
  vocab: Record<string, string>;
  handsOn: { intro: string; activity: Activity };
  environment?: LessonEnvironment;
  /** task defaults to the PDF assignment / improve step / practical test. */
  challenge: { task?: string; steps?: string[]; criteria: string[]; activity?: Activity };
  debug: { intro: string; activity: Activity };
  check: Activity;
  extension?: string;
  /** How CodeLab delivers a desktop tool or service in the browser. */
  adaptation?: string;
}

export interface Lesson {
  id: string; // e.g. logic-bloom/week-01
  course: CourseId;
  moduleSlug: string;
  moduleNumber: number;
  moduleName: string;
  week: number;
  slug: string; // week-01
  title: string;
  hook: string;
  objectives: string[];
  concepts?: string;
  explain: string[];
  vocab: Vocab[];
  guided: { intro?: string; steps: string[] };
  handsOn: { intro: string; activity: Activity };
  environment?: LessonEnvironment;
  challenge: { task: string; steps?: string[]; criteria: string[]; activity?: Activity };
  debug: { intro: string; activity: Activity };
  check: Activity;
  extension?: string;
  expected: string;
  nextWeek?: string;
  helperTip?: { misconception?: string; coaching?: string };
  platform: LessonPlatform;
  activityLabel: string;
  approvedChange?: string;
  adaptation?: string;
  source: { pdf: string; page: number; pdfTitle: string };
  /** Foundation Program only: the class-session plan from the PDF. */
  session?: FoundationSession;
  /** Advanced Program only: the session plan from the PDF. */
  advanced?: AdvancedSession;
  /** "made" when expected describes what the child makes; "output" when it is the demo's output. */
  expectedKind?: 'made' | 'output' | 'outcome';
  /** Formatted code examples (content/code-examples.ts). */
  codeExamples?: CodeExample[];
}

export interface Module {
  course: CourseId;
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
  approvedChange?: string;
  /** The name printed in the source PDF, when CodeLab shows a clearer name. */
  pdfName?: string;
  /** Foundation Program: the months inside this grade. */
  months?: ModuleMonth[];
  lessons: Lesson[];
}

export interface ModuleMonth {
  number: number;
  name: string;
  weekStart: number;
  weekEnd: number;
}

export interface Course {
  id: CourseId;
  name: string;
  tagline: string;
  age: string;
  durationWeeks: number;
  description: string;
  outcomes: string[];
  colour: 'bloom' | 'innovators' | 'foundation' | 'advanced';
  sourcePdf: string;
  /** Short "Pick this if…" guidance shown on course cards. */
  pickThis?: string[];
  /** How this course differs from the nearest other course. */
  difference?: string;
  /** What a top-level unit is called: "Module" (default) or "Grade" (Foundation Program). */
  unitLabel?: 'Module' | 'Grade';
  /** Extra facts shown on the course card, e.g. "16 months", "Python", "Complete beginners". */
  facts?: string[];
  modules: Module[];
}
