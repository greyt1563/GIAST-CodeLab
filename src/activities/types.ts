/**
 * The common activity interface. Every interactive activity in a lesson is plain
 * data of one of these shapes. The activity engine (ActivityRenderer) picks the
 * matching reusable component. Lesson text never contains activity logic.
 */

export type ActivityStatus = 'not-started' | 'in-progress' | 'complete';

interface Base {
  /** Short heading shown above the activity. */
  title: string;
  /** Kid-friendly instructions. */
  prompt: string;
}

// ---------- Logic and reasoning ----------
export interface MCQuestion {
  q: string;
  options: string[];
  answer: number;
  explain?: string;
  /** Optional block-style code shown with the question (predict the output). */
  code?: string[];
}
export interface MultipleChoiceActivity extends Base {
  type: 'multiple-choice';
  questions: MCQuestion[];
}
export interface TrueFalseActivity extends Base {
  type: 'true-false';
  statements: { text: string; answer: boolean; explain?: string }[];
  /** Optional reference card (e.g. trusted facts for checking AI output). */
  reference?: string[];
}
export interface OrderingActivity extends Base {
  type: 'ordering';
  /** Items in the CORRECT order. The component shuffles them. */
  items: string[];
}
export interface PatternActivity extends Base {
  type: 'pattern';
  rounds: { sequence: (string | null)[]; options: string[]; answer: string; rule?: string }[];
}
export interface MatchingActivity extends Base {
  type: 'matching';
  pairs: [string, string][];
  leftLabel?: string;
  rightLabel?: string;
}
export interface CategorizeActivity extends Base {
  type: 'categorize';
  categories: string[];
  items: { text: string; category: number; explain?: string }[];
}
export interface FindErrorActivity extends Base {
  type: 'find-error';
  /** Lines of a program, algorithm or plan. */
  lines: string[];
  /** Index of the line with the bug. */
  errorLine: number;
  /** Choices for the fix; the first entry in `fixes` with correct=true is right. */
  fixes: { text: string; correct: boolean }[];
  explain: string;
  /** Show lines as Scratch-like blocks. */
  asCode?: boolean;
}
export type GridCommand = 'up' | 'down' | 'left' | 'right';
export interface GridWorld {
  cols: number;
  rows: number;
  start: [number, number];
  goal: [number, number];
  walls?: [number, number][];
  items?: [number, number][];
  goalLabel?: string;
  startLabel?: string;
}
export interface TraceActivity extends Base {
  type: 'trace';
  world: GridWorld;
  program: GridCommand[];
  /** Optional repeat wrapping, e.g. program repeated N times. */
  repeat?: number;
}
export interface GridProgramActivity extends Base {
  type: 'grid-program';
  world: GridWorld;
  maxSteps?: number;
  /** Allow a "repeat" block to wrap the whole program. */
  allowRepeat?: boolean;
  /** Require the program to collect every item. */
  collectAll?: boolean;
}
export interface FillMissingActivity extends Base {
  type: 'fill-missing';
  /** Steps; null marks a blank to fill. */
  steps: (string | null)[];
  /** Correct answers for the blanks, in order. */
  answers: string[];
  /** Word bank (answers plus distractors). */
  bank: string[];
  asCode?: boolean;
}
export interface LogicGridActivity extends Base {
  type: 'logic-grid';
  rowsLabel: string;
  colsLabel: string;
  rows: string[];
  cols: string[];
  clues: string[];
  /** solution[i] = column index for row i */
  solution: number[];
}

// ---------- Interactive graphics ----------
export interface PolygonActivity extends Base {
  type: 'polygon';
  mode: 'polygon' | 'star' | 'spiral' | 'flower';
  /** Targets the student must draw (e.g. sides counts). */
  targets: { label: string; sides: number }[];
}
export interface SymmetryActivity extends Base {
  type: 'symmetry';
  size: number;
  mirror: 'vertical' | 'both';
  /** Minimum painted cells for completion. */
  minCells: number;
}
export interface PatternArtActivity extends Base {
  type: 'pattern-art';
  mode: 'tessellation' | 'generative' | 'interactive' | 'composition';
  goal: string;
}
export interface BeatMakerActivity extends Base {
  type: 'beat-maker';
  instruments: string[];
  steps: number;
  /** A rhythm to copy (rows of 0/1), optional. */
  target?: number[][];
}
export interface ChartActivity extends Base {
  type: 'chart';
  mode: 'read' | 'build' | 'tally';
  data: { label: string; value: number; icon?: string }[];
  questions?: MCQuestion[];
  unit?: string;
  pictograph?: boolean;
}

// ---------- Simulations ----------
export type SimulationModel = 'particles' | 'ecosystem' | 'weather' | 'orbit' | 'bounce' | 'experiment' | 'telemetry';
export interface SimulationActivity extends Base {
  type: 'simulation';
  model: SimulationModel;
  questions: MCQuestion[];
  /** What the student should try changing. */
  tryThis: string[];
}

// ---------- AI literacy ----------
export interface ClassifierActivity extends Base {
  type: 'classifier';
  dataset: 'fruit' | 'animals' | 'pets-biased' | 'shapes';
  questions: MCQuestion[];
}
export interface RuleBuilderActivity extends Base {
  type: 'rule-builder';
  features: string[];
  items: { name: string; emoji: string; features: Record<string, boolean>; label: string }[];
  labels: [string, string];
}

// ---------- Engineering and project tools ----------
export interface ProblemStatementActivity extends Base {
  type: 'problem-statement';
  examples?: string[];
}
export interface IdeaOrganiserActivity extends Base {
  type: 'idea-organiser';
  minIdeas: number;
  criteria: string[];
}
export interface WireframeActivity extends Base {
  type: 'wireframe';
  parts: string[];
  minParts: number;
}
export interface ChecklistActivity extends Base {
  type: 'checklist';
  items: string[];
}
export interface FeedbackActivity extends Base {
  type: 'feedback';
  sampleFeedback?: string[];
}
export interface TaskBoardActivity extends Base {
  type: 'task-board';
  starterTasks: string[];
}
export interface PlannerActivity extends Base {
  type: 'planner';
  fields: { label: string; hint: string; long?: boolean }[];
}

// ---------- Foundation Program tools ----------
export interface BinaryActivity extends Base {
  type: 'binary';
  /** Numbers (0-255) the student must build by switching bits on and off. */
  targets: { value: number; label?: string }[];
}
export interface RubricActivity extends Base {
  type: 'rubric';
  /** Criteria with their maximum points (e.g. the Week 27 /20 rubric). */
  criteria: { label: string; max: number; hint?: string }[];
  /** Score bands, highest first: score >= min shows the message. */
  bands: { min: number; label: string }[];
}
export interface EscapeRoomActivity extends Base {
  type: 'escape-room';
  stages: { title: string; clue: string; code?: string[]; options: string[]; answer: number; explain: string }[];
  finalMessage: string;
}
export interface GitSimActivity extends Base {
  type: 'git-sim';
  fileName: string;
  starterContent: string;
  /** Commits needed to complete. */
  minCommits: number;
}
export interface ImageLabActivity extends Base {
  type: 'image-lab';
  mode: 'convert' | 'cartoon';
}
export interface DuplicateFinderActivity extends Base {
  type: 'duplicate-finder';
}
export interface ConnectionCheckActivity extends Base {
  type: 'connection-check';
}

// ---------- Advanced Program (ages 13–14): data, ML and capstone tools ----------
/** Section ids of the shared capstone plan (one plan for Weeks 91–96). */
export type CapstoneSection = 'problem' | 'users' | 'requirements' | 'design' | 'milestones' | 'testing' | 'improvements' | 'presentation' | 'reflection';
export interface CapstonePlannerActivity extends Base {
  type: 'capstone-planner';
  /** Sections this week asks the student to complete (all sections stay editable). */
  focus: CapstoneSection[];
}
/** Labelled sample data with a model score; the student moves the decision threshold. */
export interface ThresholdLabActivity extends Base {
  type: 'threshold-lab';
  positive: string;
  negative: string;
  /** score 0..1 from a (pretend) model and the true label. Sample data, clearly labelled. */
  items: { name: string; score: number; actual: boolean }[];
  /** Goal: find a threshold meeting these minimums (0..1). */
  goal: { precision?: number; recall?: number };
}
/** Real k-nearest-neighbours on a small labelled sample dataset. */
export interface KnnLabActivity extends Base {
  type: 'knn-lab';
  xLabel: string;
  yLabel: string;
  /** Axis ranges. */
  xMax: number;
  yMax: number;
  points: { x: number; y: number; label: string }[];
  /** Questions: predict the label of each query point for its k. */
  tasks: { x: number; y: number; k: number }[];
}
/** Fit a straight line by hand and compare with the least-squares line. */
export interface LineFitActivity extends Base {
  type: 'line-fit';
  xLabel: string;
  yLabel: string;
  xMax: number;
  yMax: number;
  points: { x: number; y: number }[];
  /** Complete when the student's mean squared error is within this factor of the best (e.g. 1.15). */
  tolerance: number;
}

export type Activity =
  | MultipleChoiceActivity
  | TrueFalseActivity
  | OrderingActivity
  | PatternActivity
  | MatchingActivity
  | CategorizeActivity
  | FindErrorActivity
  | TraceActivity
  | GridProgramActivity
  | FillMissingActivity
  | LogicGridActivity
  | PolygonActivity
  | SymmetryActivity
  | PatternArtActivity
  | BeatMakerActivity
  | ChartActivity
  | SimulationActivity
  | ClassifierActivity
  | RuleBuilderActivity
  | ProblemStatementActivity
  | IdeaOrganiserActivity
  | WireframeActivity
  | ChecklistActivity
  | FeedbackActivity
  | TaskBoardActivity
  | PlannerActivity
  | BinaryActivity
  | RubricActivity
  | EscapeRoomActivity
  | GitSimActivity
  | ImageLabActivity
  | DuplicateFinderActivity
  | ConnectionCheckActivity
  | CapstonePlannerActivity
  | ThresholdLabActivity
  | KnnLabActivity
  | LineFitActivity;

export type ActivityType = Activity['type'];

export interface ActivityProps<A extends Activity = Activity> {
  activity: A;
  /** Unique id for saving local notes, e.g. "logic-bloom/week-03/hands-on". */
  storageKey: string;
  onStatusChange: (status: ActivityStatus) => void;
}
