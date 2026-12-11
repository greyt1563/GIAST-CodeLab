/** AI literacy activities: a transparent nearest-neighbour classifier and a rule builder. */
import { useCallback, useMemo, useState } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';
import { ActivityShell, Feedback, ReasonButton, useReportStatus } from './common';
import { DATASETS, accuracyByGroup, predict, type Example } from './datasets';
import { MultipleChoice } from './logic';
import type { ActivityProps, ActivityStatus, ClassifierActivity, RuleBuilderActivity } from './types';

const FEATURE_NAMES: Record<string, string> = {
  red: 'is red', green: 'is green', yellow: 'is yellow', orange: 'is orange', long: 'length', round: 'roundness',
  legs: 'legs', fur: 'fur', fins: 'fins', wings: 'wings', water: 'lives in water', breathesAir: 'breathes air', feathers: 'feathers',
  black: 'is black', white: 'is white', tabby: 'is tabby', size: 'size', pointyEars: 'pointy ears', longSnout: 'long snout', corners: 'corners',
};

export function Classifier({ activity, storageKey, onStatusChange }: ActivityProps<ClassifierActivity>) {
  const ds = DATASETS[activity.dataset];
  const setNames = ds.trainSets ? Object.keys(ds.trainSets) : [];
  const [st, setSt] = usePersistentState(storageKey, {
    selected: ds.defaultSelected ?? ([] as string[]),
    features: ds.features,
    trainSet: setNames[0] ?? '',
    trained: null as null | { selected: string[]; features: string[]; trainSet: string },
    tested: [] as string[],
  });
  const [qStatus, setQStatus] = useState<ActivityStatus>('not-started');
  const onQ = useCallback((s: ActivityStatus) => setQStatus(s), []);

  const pool: Example[] = ds.trainSets ? ds.trainSets[st.trainSet] ?? [] : ds.train;
  const trainingSet = ds.trainSets ? pool : pool.filter((e) => st.selected.includes(e.id));
  const model = st.trained;
  const modelTrain = model ? (ds.trainSets ? ds.trainSets[model.trainSet] ?? [] : ds.train.filter((e) => model.selected.includes(e.id))) : [];
  const results = useMemo(() => (model ? ds.test.map((t) => ({ t, p: predict(t, modelTrain, model.features) })) : []), [model, ds, modelTrain]);
  const right = results.filter((r) => r.p.label === r.t.label).length;
  const usedBoth = !ds.trainSets || setNames.every((n) => st.tested.includes(n));
  const complete = !!model && results.length > 0 && usedBoth && qStatus === 'complete';
  useReportStatus(complete ? 'complete' : model || st.selected.length ? 'in-progress' : 'not-started', onStatusChange);

  const train = () => setSt((s) => ({ ...s, trained: { selected: s.selected, features: s.features, trainSet: s.trainSet }, tested: s.tested.includes(s.trainSet) ? s.tested : [...s.tested, s.trainSet] }));
  const toggle = (id: string) => setSt((s) => ({ ...s, selected: s.selected.includes(id) ? s.selected.filter((x) => x !== id) : [...s.selected, id] }));
  const counts = ds.labels.map((l) => trainingSet.filter((e) => e.label === l).length);
  const groups = model && ds.trainSets ? accuracyByGroup(ds.test, modelTrain, model.features) : null;

  return (
    <ActivityShell title={activity.title} prompt={activity.prompt} className="classifier">
      <p className="hint">
        How it works: the computer measures each example’s features as numbers. To classify something new, it finds the most similar training example and copies its label. No internet, no camera: everything runs here.
      </p>
      <section className="cl-step">
        <h5>1. Training data</h5>
        {ds.trainSets ? (
          <div className="dataset-switch" role="radiogroup" aria-label="Training set">
            {setNames.map((n) => (
              <label key={n} className="option">
                <input type="radio" name={`${storageKey}-set`} checked={st.trainSet === n} onChange={() => setSt((s) => ({ ...s, trainSet: n }))} /> {n}
              </label>
            ))}
          </div>
        ) : (
          <p>Click examples to add them to (or remove them from) the training set.</p>
        )}
        <div className="example-pool">
          {ds.labels.map((label) => (
            <div key={label} className="pool-group">
              <strong>{label}</strong>
              <div>
                {pool
                  .filter((e) => e.label === label)
                  .map((e) =>
                    ds.trainSets ? (
                      <span key={e.id} className="example in" title={e.name}>
                        {e.emoji} <small>{e.name}</small>
                      </span>
                    ) : (
                      <button key={e.id} type="button" className={`example ${st.selected.includes(e.id) ? 'in' : ''}`} aria-pressed={st.selected.includes(e.id)} onClick={() => toggle(e.id)}>
                        {e.emoji} <small>{e.name}</small>
                      </button>
                    ),
                  )}
              </div>
            </div>
          ))}
        </div>
        <p className="hint">Training set: {ds.labels.map((l, i) => `${counts[i]} ${l}`).join(', ')}.</p>
        {ds.selectableFeatures && (
          <fieldset className="features">
            <legend>Features the computer may use</legend>
            {ds.features.map((f) => (
              <label key={f} className="chip">
                <input type="checkbox" checked={st.features.includes(f)} onChange={() => setSt((s) => ({ ...s, features: s.features.includes(f) ? s.features.filter((x) => x !== f) : [...s.features, f] }))} /> {FEATURE_NAMES[f] ?? f}
              </label>
            ))}
          </fieldset>
        )}
        <ReasonButton onClick={train} reason={!trainingSet.length ? 'Add some training examples first.' : !st.features.length ? 'Tick at least one feature first.' : null}>
          🧠 Train
        </ReasonButton>
        {counts.some((c) => c === 0) && trainingSet.length > 0 && <Feedback kind="info">Some labels have no examples. The computer can never guess a label it has not seen!</Feedback>}
      </section>
      {model && (
        <section className="cl-step">
          <h5>2. Test on new examples it has never seen</h5>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Test item</th>
                <th scope="col">AI says</th>
                <th scope="col">Confidence</th>
                <th scope="col">Correct?</th>
              </tr>
            </thead>
            <tbody>
              {results.map(({ t, p }) => (
                <tr key={t.id} className={p.label === t.label ? 'right' : 'wrong'}>
                  <th scope="row">
                    {t.emoji} {t.name}
                  </th>
                  <td>{p.label ?? '?'}</td>
                  <td>
                    <meter min={0} max={1} value={p.confidence} aria-label={`${Math.round(p.confidence * 100)} percent`} /> {Math.round(p.confidence * 100)}%
                  </td>
                  <td>{p.label === t.label ? '✅' : `❌ (really ${t.label})`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            <strong>
              Accuracy: {right}/{results.length} ({Math.round((right / results.length) * 100)}%)
            </strong>
          </p>
          {groups && (
            <table className="data-table">
              <caption>Fairness check: accuracy for each group ({model.trainSet})</caption>
              <tbody>
                {Object.entries(groups).map(([g, v]) => (
                  <tr key={g} className={v.right === v.total ? 'right' : 'wrong'}>
                    <th scope="row">{g}</th>
                    <td>
                      {v.right}/{v.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {ds.trainSets && !usedBoth && <Feedback kind="info">Now switch to the other training set, train again and compare.</Feedback>}
        </section>
      )}
      <MultipleChoice activity={{ type: 'multiple-choice', title: 'Think about it', prompt: 'Answer after you have trained and tested.', questions: activity.questions }} storageKey={`${storageKey}/questions`} onStatusChange={onQ} />
    </ActivityShell>
  );
}

export function RuleBuilder({ activity, storageKey, onStatusChange }: ActivityProps<RuleBuilderActivity>) {
  const [rule, setRule] = usePersistentState<{ feature: string; negate: boolean; tested: boolean }>(storageKey, { feature: activity.features[0], negate: false, tested: false });
  const results = activity.items.map((it) => {
    const has = !!it.features[rule.feature];
    const guess = has !== rule.negate ? activity.labels[0] : activity.labels[1];
    return { it, guess, ok: guess === it.label };
  });
  const right = results.filter((r) => r.ok).length;
  const perfect = rule.tested && right === results.length;
  useReportStatus(perfect ? 'complete' : rule.tested ? 'in-progress' : 'not-started', onStatusChange);
  return (
    <ActivityShell title={activity.title} prompt={activity.prompt} className="rule-builder">
      <div className="rule-sentence">
        <span>IF the creature</span>
        <select aria-label="Does or does not" value={rule.negate ? 'not' : 'yes'} onChange={(e) => setRule((r) => ({ ...r, negate: e.target.value === 'not', tested: false }))}>
          <option value="yes">does</option>
          <option value="not">does NOT</option>
        </select>
        <select aria-label="Feature" value={rule.feature} onChange={(e) => setRule((r) => ({ ...r, feature: e.target.value, tested: false }))}>
          {activity.features.map((f) => (
            <option key={f} value={f}>
              {f.replace(/^(has|is|can) /, (m) => `${m}`)}
            </option>
          ))}
        </select>
        <span>
          THEN <strong>{activity.labels[0]}</strong> ELSE <strong>{activity.labels[1]}</strong>
        </span>
        <button type="button" className="btn primary" onClick={() => setRule((r) => ({ ...r, tested: true }))}>
          Test rule
        </button>
      </div>
      <table className="data-table feature-matrix">
        <thead>
          <tr>
            <th scope="col">Creature</th>
            {activity.features.map((f) => (
              <th key={f} scope="col">
                {f}
              </th>
            ))}
            {rule.tested && <th scope="col">Rule says</th>}
            {rule.tested && <th scope="col">Really</th>}
          </tr>
        </thead>
        <tbody>
          {results.map(({ it, guess, ok }) => (
            <tr key={it.name} className={rule.tested ? (ok ? 'right' : 'wrong') : ''}>
              <th scope="row">
                {it.emoji} {it.name}
              </th>
              {activity.features.map((f) => (
                <td key={f}>{it.features[f] ? '✔️' : '—'}</td>
              ))}
              {rule.tested && <td>{guess}</td>}
              {rule.tested && <td>{it.label}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      {rule.tested && (
        <Feedback kind={perfect ? 'good' : 'bad'}>
          {perfect ? `Perfect split! "${rule.feature}" separates the two groups.` : `${right} of ${results.length} correct. Look at the table: which feature is different between the two planets?`}
        </Feedback>
      )}
    </ActivityShell>
  );
}
