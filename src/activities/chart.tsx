/** Data activities: tally, build a bar chart, read a bar chart or pictograph. */
import { useCallback, useState } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';
import { ActivityShell, Feedback, useReportStatus } from './common';
import { MultipleChoice } from './logic';
import type { ActivityProps, ActivityStatus, ChartActivity } from './types';

const BAR_COLOURS = ['#e76f51', '#2a9d8f', '#e9c46a', '#457b9d', '#9b5de5', '#f15bb5'];

export function BarChart({ data, max, unit, pictograph }: { data: { label: string; value: number; icon?: string }[]; max: number; unit?: string; pictograph?: boolean }) {
  if (pictograph) {
    const per = Number((unit ?? '1').match(/\d+/)?.[0] ?? 1);
    return (
      <table className="pictograph">
        <caption>Each {data[0]?.icon ?? '⭐'} = {unit ?? '1'}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <th scope="row">{d.label}</th>
              <td aria-label={`${d.label}: ${d.value / per} symbols`}>{(d.icon ?? '⭐').repeat(Math.round(d.value / per))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  const top = Math.max(1, max);
  return (
    <figure className="bar-chart" role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(', ')}>
      <div className="bars" style={{ ['--top' as string]: top }}>
        {data.map((d, i) => (
          <div key={d.label} className="bar-col">
            <span className="bar-value">{d.value}</span>
            <div className="bar" style={{ height: `${(d.value / top) * 100}%`, background: BAR_COLOURS[i % BAR_COLOURS.length] }} />
            <span className="bar-label">
              {d.icon} {d.label}
            </span>
          </div>
        ))}
      </div>
    </figure>
  );
}

export function Chart({ activity, storageKey, onStatusChange }: ActivityProps<ChartActivity>) {
  const needsInput = activity.mode !== 'read';
  const [values, setValues] = usePersistentState<number[]>(storageKey, () => activity.data.map(() => 0));
  const [qStatus, setQStatus] = useState<ActivityStatus>('not-started');
  const inputDone = !needsInput || activity.data.every((d, i) => values[i] === d.value);
  const hasQuestions = !!activity.questions?.length;
  const complete = inputDone && (!hasQuestions || qStatus === 'complete');
  const started = values.some(Boolean) || qStatus !== 'not-started';
  useReportStatus(complete ? 'complete' : started ? 'in-progress' : 'not-started', onStatusChange);
  const onQ = useCallback((s: ActivityStatus) => setQStatus(s), []);
  const max = Math.max(...activity.data.map((d) => d.value), ...values) + 1;

  const change = (i: number, delta: number) => setValues((prev) => prev.map((v, j) => (j === i ? Math.max(0, Math.min(30, v + delta)) : v)));

  return (
    <ActivityShell title={activity.title} prompt={activity.prompt} className="chart-activity">
      {activity.mode === 'tally' && (
        <table className="tally-table">
          <thead>
            <tr>
              <th scope="col">Choice</th>
              <th scope="col">Tally</th>
              <th scope="col">Total</th>
              <th scope="col">Add / remove</th>
            </tr>
          </thead>
          <tbody>
            {activity.data.map((d, i) => (
              <tr key={d.label} className={values[i] === d.value ? 'right' : ''}>
                <th scope="row">
                  {d.icon} {d.label}
                </th>
                <td className="tally-marks" aria-label={`${values[i]} tally marks`}>
                  {'𝍸'.repeat(Math.floor(values[i] / 5))}
                  {'|'.repeat(values[i] % 5)}
                </td>
                <td>{values[i]}</td>
                <td>
                  <button type="button" className="btn small" aria-label={`Add one to ${d.label}`} onClick={() => change(i, 1)}>
                    +1
                  </button>
                  <button type="button" className="btn small" aria-label={`Remove one from ${d.label}`} onClick={() => change(i, -1)}>
                    −1
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {activity.mode === 'build' && (
        <>
          <BarChart data={activity.data.map((d, i) => ({ ...d, value: values[i] }))} max={max} />
          <div className="bar-controls">
            {activity.data.map((d, i) => (
              <div key={d.label} className={`bar-control ${values[i] === d.value ? 'right' : ''}`}>
                <span>
                  {d.icon} {d.label}: {values[i]}
                </span>
                <button type="button" className="btn small" aria-label={`Lower ${d.label}`} onClick={() => change(i, -1)}>
                  −
                </button>
                <button type="button" className="btn small" aria-label={`Raise ${d.label}`} onClick={() => change(i, 1)}>
                  +
                </button>
              </div>
            ))}
          </div>
        </>
      )}
      {activity.mode === 'tally' && inputDone && <BarChart data={activity.data} max={max} />}
      {activity.mode === 'read' && <BarChart data={activity.data} max={max} unit={activity.unit} pictograph={activity.pictograph} />}
      {needsInput && (inputDone ? <Feedback kind="good">The data is entered correctly!</Feedback> : values.some(Boolean) && <Feedback kind="info">Keep going: match every number in the instructions.</Feedback>)}
      {hasQuestions && (inputDone || activity.mode === 'read') && (
        <MultipleChoice
          activity={{ type: 'multiple-choice', title: 'Questions about the data', prompt: 'Use the chart to answer.', questions: activity.questions! }}
          storageKey={`${storageKey}/questions`}
          onStatusChange={onQ}
        />
      )}
    </ActivityShell>
  );
}
