/**
 * The activity engine: picks the reusable component for an activity's type.
 * Lesson content is plain data; all behaviour lives in these components.
 */
import type { ComponentType } from 'react';
import { CapstonePlanner, KnnLab, LineFit, ThresholdLab } from './advanced';
import { Classifier, RuleBuilder } from './ai';
import { Chart } from './chart';
import { BinaryBits, ConnectionCheck, DuplicateFinder, EscapeRoom, GitSim, ImageLab, Rubric } from './foundation';
import { BeatMaker, PatternArt, PolygonExplorer, SymmetryPainter } from './graphics';
import { GridProgram, Trace } from './grid';
import { Categorize, FillMissing, FindError, LogicGrid, Matching, MultipleChoice, Ordering, Pattern, TrueFalse } from './logic';
import { Checklist, FeedbackLog, IdeaOrganiser, Planner, ProblemStatement, TaskBoard, Wireframe } from './tools';
import { Simulation } from '../simulations/SimulationView';
import type { Activity, ActivityProps, ActivityType } from './types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ACTIVITY_REGISTRY: Record<ActivityType, ComponentType<ActivityProps<any>>> = {
  'multiple-choice': MultipleChoice,
  'true-false': TrueFalse,
  ordering: Ordering,
  pattern: Pattern,
  matching: Matching,
  categorize: Categorize,
  'find-error': FindError,
  trace: Trace,
  'grid-program': GridProgram,
  'fill-missing': FillMissing,
  'logic-grid': LogicGrid,
  polygon: PolygonExplorer,
  symmetry: SymmetryPainter,
  'pattern-art': PatternArt,
  'beat-maker': BeatMaker,
  chart: Chart,
  simulation: Simulation,
  classifier: Classifier,
  'rule-builder': RuleBuilder,
  'problem-statement': ProblemStatement,
  'idea-organiser': IdeaOrganiser,
  wireframe: Wireframe,
  checklist: Checklist,
  feedback: FeedbackLog,
  'task-board': TaskBoard,
  planner: Planner,
  binary: BinaryBits,
  rubric: Rubric,
  'escape-room': EscapeRoom,
  'git-sim': GitSim,
  'image-lab': ImageLab,
  'duplicate-finder': DuplicateFinder,
  'connection-check': ConnectionCheck,
  'capstone-planner': CapstonePlanner,
  'threshold-lab': ThresholdLab,
  'knn-lab': KnnLab,
  'line-fit': LineFit,
};

export const ACTIVITY_TYPE_NAMES: Record<ActivityType, string> = {
  'multiple-choice': 'Multiple choice',
  'true-false': 'True or false',
  ordering: 'Put in order',
  pattern: 'Pattern',
  matching: 'Matching',
  categorize: 'Sort into groups',
  'find-error': 'Find the error',
  trace: 'Trace the program',
  'grid-program': 'Program the rover',
  'fill-missing': 'Fill the missing step',
  'logic-grid': 'Logic grid',
  polygon: 'Turtle geometry',
  symmetry: 'Symmetry painter',
  'pattern-art': 'Pattern art',
  'beat-maker': 'Beat maker',
  chart: 'Data chart',
  simulation: 'Simulation',
  classifier: 'AI classifier',
  'rule-builder': 'Rule builder',
  'problem-statement': 'Problem statement',
  'idea-organiser': 'Idea organiser',
  wireframe: 'Wireframe',
  checklist: 'Checklist',
  feedback: 'Feedback log',
  'task-board': 'Task board',
  planner: 'Planner',
  binary: 'Binary bits',
  rubric: 'Self-assessment rubric',
  'escape-room': 'Code escape room',
  'git-sim': 'Git simulation',
  'image-lab': 'Image lab',
  'duplicate-finder': 'Duplicate finder',
  'connection-check': 'Internet connection check',
  'capstone-planner': 'Capstone planner',
  'threshold-lab': 'Threshold lab (precision and recall)',
  'knn-lab': 'k-nearest neighbours lab',
  'line-fit': 'Line of best fit',
};

export function ActivityRenderer(props: ActivityProps<Activity>) {
  const C = ACTIVITY_REGISTRY[props.activity.type];
  if (!C) return <p role="alert">This activity type is not available.</p>;
  return (
    <div className={`activity-type-${props.activity.type}`} data-activity-type={props.activity.type}>
      <C {...props} />
    </div>
  );
}
