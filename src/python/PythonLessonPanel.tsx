/** Python Lab inside a lesson (Young Innovators Weeks 58–63, Foundation Program). The editor and Python runtime load lazily. */
import { lazy, Suspense } from 'react';
import { getCourse } from '../courses';
import type { Lesson, PythonEnvironment } from '../courses/types';
import { assetUrl } from '../utils/download';

const PythonWorkspace = lazy(() => import('./PythonWorkspace'));

export function PythonLessonPanel({ lesson, env, onUsed }: { lesson: Lesson; env: PythonEnvironment; onUsed?: () => void }) {
  return (
    <div className="python-lesson">
      <ol className="steps">
        {env.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p className="expected">
        <strong>What you should see:</strong> {env.expected}
      </p>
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
      <Suspense fallback={<p className="py-loading">Loading Python Lab…</p>}>
        <PythonWorkspace slot={lesson.id} name={`${getCourse(lesson.course)?.name ?? 'GIAST'} Week ${lesson.week} ${lesson.title}`} starter={env.starter} solution={env.solution} onUsed={onUsed} turtle={env.turtle ?? true} fileName={env.file} />
      </Suspense>
      {env.notebook && (
        <p className="hint">
          Prefer Google Colab? You can still{' '}
          <a href={assetUrl(`notebooks/${env.notebook}`)} download={env.notebook}>
            download this week’s Colab notebook ({env.notebook})
          </a>
          . Colab is a separate Google service that needs a Google account; Python Lab does not.
        </p>
      )}
    </div>
  );
}
