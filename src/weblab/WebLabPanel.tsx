/** Web Lab inside an Advanced Program lesson. The editor and preview load lazily. */
import { lazy, Suspense } from 'react';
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
      <p className="expected">
        <strong>What you should see:</strong> {env.expected}
      </p>
      <Suspense fallback={<p className="py-loading">Loading Web Lab…</p>}>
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
