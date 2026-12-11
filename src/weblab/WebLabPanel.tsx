/** Web Lab inside a NextGen Coders Lab lesson. The editor and preview load lazily. */
import { lazy, Suspense } from 'react';
import { LoadingState } from '../components/LoadingState';
import { getCourse } from '../courses';
import type { Lesson, WebEnvironment } from '../courses/types';

const WebLab = lazy(() => import('./WebLab'));

export function WebLabPanel({ lesson, env, onUsed }: { lesson: Lesson; env: WebEnvironment; onUsed?: () => void }) {
  return (
    <div className="web-lesson">
      <ol className="steps">
        {env.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <Suspense fallback={<LoadingState label="Loading Web Lab…" detail="The editor and preview appear in a moment." minHeight={560} testId="web-loading" />}>
        <WebLab
          slot={lesson.id}
          name={`${getCourse(lesson.course)?.name ?? 'GIAST'} Week ${lesson.week} ${lesson.title}`}
          starter={env.files}
          solution={env.solution}
          mockApi={env.mockApi}
          onUsed={onUsed}
        />
      </Suspense>
    </div>
  );
}
