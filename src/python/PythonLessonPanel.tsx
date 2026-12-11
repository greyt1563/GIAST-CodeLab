/** Python Lab inside a lesson (Young Innovators Weeks 58–63, Foundation Program, NextGen Coders Lab). The editor and Python runtime load lazily. */
import { lazy, Suspense } from 'react';
import { getCourse } from '../courses';
import type { Lesson, PythonEnvironment } from '../courses/types';
import { LoadingState } from '../components/LoadingState';

const PythonWorkspace = lazy(() => import('./PythonWorkspace'));

export function PythonLessonPanel({
  lesson,
  env,
  onUsed,
  request,
}: {
  lesson: Lesson;
  env: PythonEnvironment;
  onUsed?: () => void;
  request?: { id: number; code: string; title: string } | null;
}) {
  return (
    <div className="python-lesson">
      <ol className="steps">
        {env.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      {env.sampleInputs && env.sampleInputs.length > 0 && (
        <p className="hint">
          <strong>Example answers to type when the program asks:</strong>{' '}
          {env.sampleInputs.map((a, i) => (
            <span key={i}>
              {i > 0 && ', '}
              <code>{a}</code>
            </span>
          ))}
        </p>
      )}
      <Suspense fallback={<LoadingState label="Loading Python Lab…" detail="The editor appears in a moment." minHeight={560} testId="py-loading" />}>
        <PythonWorkspace
          slot={lesson.id}
          name={`${getCourse(lesson.course)?.name ?? 'GIAST'} Week ${lesson.week} ${lesson.title}`}
          starter={env.starter}
          solution={env.solution}
          onUsed={onUsed}
          turtle={env.turtle ?? true}
          fileName={env.file}
          request={request}
        />
      </Suspense>
    </div>
  );
}
