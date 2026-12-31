import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ALL_LESSONS, lessonPath } from '../courses';
import { notifyProgress } from '../hooks/useProgress';
import { useTitle } from '../hooks/useTitle';
import { RewardSummary } from '../progress/RewardSummary';
import { flushLearner, mergeLearnerFromBackup, reloadLearner } from '../progress/store';
import { deletePython, listPython, safePyName, type StoredPython } from '../python/files';
import { applyBackup, buildBackupZip, collectBackup, readBackup, type RestoreMode, type RestorePlan } from '../storage/backup';
import { clearAll, deleteProject, listProjects, requestPersistence, storageEstimate, type StoredProject } from '../storage/db';
import { safeFileName } from '../storage/sb3';
import { downloadBlob, downloadText } from '../utils/download';
import { APP_VERSION } from '../version';
import { deleteWeb, filesSize, listWeb, type StoredWeb } from '../weblab/files';
import { makeZip } from '../weblab/zip';

const fmtSize = (n?: number) => (n === undefined ? '?' : n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

type Tab = 'scratch' | 'python' | 'web';
type Confirm = null | { kind: 'one' | 'py' | 'web'; id: string; name: string } | { kind: 'all' };

const LAB_NAMES = { '/scratch-lab': 'Scratch Lab', '/python-lab': 'Python Lab', '/web-lab': 'Web Lab' } as const;

function where(slot: string, lab: keyof typeof LAB_NAMES) {
  const lesson = ALL_LESSONS.find((l) => l.id === slot);
  return lesson ? { to: lessonPath(lesson), label: `Week ${lesson.week}: ${lesson.title}` } : slot === 'lab' ? { to: lab, label: LAB_NAMES[lab] } : null;
}

export function MyWorkPage() {
  useTitle('My Work');
  const [projects, setProjects] = useState<StoredProject[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [est, setEst] = useState<{ usage?: number; quota?: number; persisted?: boolean }>({});
  const [pyFiles, setPyFiles] = useState<(StoredPython & { slot: string })[] | null>(null);
  const [webFiles, setWebFiles] = useState<(StoredWeb & { slot: string })[] | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('scratch');
  const [dangerOpen, setDangerOpen] = useState(false);
  const [busy, setBusy] = useState<null | 'backup' | 'restore'>(null);
  const [plan, setPlan] = useState<RestorePlan | null>(null);
  const [mode, setMode] = useState<RestoreMode>('keep');
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ scratch: null, python: null, web: null });

  const load = useCallback(() => {
    listProjects()
      .then((p) => {
        setProjects(p);
        setError(null);
      })
      .catch((e) => {
        setProjects([]);
        setError((e as Error).message);
      });
    listPython()
      .then(setPyFiles)
      .catch(() => setPyFiles([]));
    listWeb()
      .then(setWebFiles)
      .catch(() => setWebFiles([]));
    storageEstimate().then(setEst);
  }, []);
  useEffect(load, [load]);

  const counts = { scratch: projects?.length ?? 0, python: pyFiles?.length ?? 0, web: webFiles?.length ?? 0 };
  const total = counts.scratch + counts.python + counts.web;
  const loaded = projects !== null && pyFiles !== null && webFiles !== null;

  const doConfirm = async () => {
    const c = confirm;
    setConfirm(null);
    try {
      if (c?.kind === 'one') {
        await deleteProject(c.id);
        setMsg(`Deleted “${c.name}”.`);
      } else if (c?.kind === 'py') {
        await deletePython(c.id);
        setMsg(`Deleted “${c.name}”.`);
      } else if (c?.kind === 'web') {
        await deleteWeb(c.id);
        setMsg(`Deleted “${c.name}”.`);
      } else if (c?.kind === 'all') {
        await flushLearner();
        await clearAll();
        await reloadLearner();
        notifyProgress();
        setDangerOpen(false);
        setMsg('All GIAST CodeLab data in this browser was deleted.');
      }
    } catch (e) {
      setMsg(`Could not delete: ${(e as Error).message}`);
    }
    load();
  };

  const downloadAll = async () => {
    setBusy('backup');
    try {
      await flushLearner();
      const { zip, manifest } = buildBackupZip(await collectBackup(), APP_VERSION);
      const date = manifest.createdAt.slice(0, 10);
      downloadBlob(`giast-codelab-my-work-${date}.zip`, new Blob([zip], { type: 'application/zip' }));
      setMsg(
        `Downloaded giast-codelab-my-work-${date}.zip with ${plural(manifest.counts.scratch, 'Scratch project', 'Scratch projects')}, ${plural(manifest.counts.python, 'Python program', 'Python programs')}, ${plural(manifest.counts.web, 'web project', 'web projects')} and your progress. Keep it somewhere safe.`,
      );
    } catch (e) {
      setMsg(`Could not make the backup: ${(e as Error).message}`);
    } finally {
      setBusy(null);
    }
  };

  const chooseBackup = async (file: File | undefined) => {
    if (!file) return;
    setRestoreError(null);
    setPlan(null);
    setBusy('restore');
    try {
      const existing = { scratch: new Set((projects ?? []).map((p) => p.lessonId)), python: new Set((pyFiles ?? []).map((p) => p.slot)), web: new Set((webFiles ?? []).map((p) => p.slot)) };
      const r = await readBackup(await file.arrayBuffer(), existing);
      if (r.ok) {
        setPlan(r.plan);
        setMode('keep');
      } else setRestoreError(r.error);
    } catch (e) {
      setRestoreError(`Could not read this file: ${(e as Error).message}`);
    } finally {
      setBusy(null);
    }
  };

  const restore = async () => {
    if (!plan) return;
    setBusy('restore');
    try {
      const r = await applyBackup(plan, mode, mergeLearnerFromBackup);
      await flushLearner();
      notifyProgress();
      setPlan(null);
      setMsg(
        `Restored: ${plural(r.added, 'new project', 'new projects')}${r.replaced ? `, ${plural(r.replaced, 'project', 'projects')} replaced` : ''}${r.kept ? `, ${plural(r.kept, 'project', 'projects')} kept as they were on this device` : ''}. Progress and badges were combined.`,
      );
    } catch (e) {
      setRestoreError(`Restoring stopped: ${(e as Error).message}. Anything already restored was kept.`);
    } finally {
      setBusy(null);
      load();
    }
  };

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'scratch', label: 'Scratch', icon: '🐱' },
    { id: 'python', label: 'Python', icon: '🐍' },
    { id: 'web', label: 'Web', icon: '🌐' },
  ];
  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + d + tabs.length) % tabs.length;
    setTab(tabs[n].id);
    tabRefs.current[tabs[n].id]?.focus();
  };
  const conflicts = plan?.items.filter((i) => i.exists).length ?? 0;

  return (
    <div className="page my-work">
      <h1>My Work</h1>
      <div className="save-warning" role="note" data-testid="save-warning">
        <strong>⚠️ Your work is saved only in this browser on this device.</strong> Clearing browsing data, a private window or a different device can lose it. Use{' '}
        <strong>Download All My Work</strong> below to keep a safe copy.
      </div>
      {msg && (
        <p className="scratch-message msg-info" role="status">
          {msg}
        </p>
      )}
      {error && (
        <p className="scratch-message msg-error" role="alert">
          Browser storage is not available: {error}. Projects cannot be saved in this browser (for example in some private windows).
        </p>
      )}

      <RewardSummary />

      <section aria-labelledby="backup-h">
        <h2 id="backup-h">Back up and restore</h2>
        <div className="backup-tools">
          <button type="button" className="btn primary" onClick={() => void downloadAll()} disabled={busy !== null || !loaded} data-testid="download-all">
            {busy === 'backup' ? '⏳ Making your ZIP…' : '⬇ Download All My Work'}
          </button>
          <button type="button" className="btn" onClick={() => fileInput.current?.click()} disabled={busy !== null || !loaded} data-testid="restore-button">
            {busy === 'restore' ? '⏳ Checking…' : '⬆ Restore from a backup'}
          </button>
          <input ref={fileInput} type="file" hidden accept=".zip,application/zip" data-testid="restore-input" onChange={(e) => void chooseBackup(e.target.files?.[0]).finally(() => (e.target.value = ''))} />
        </div>
        <p className="hint">The ZIP has every Scratch, Python and Web project, plus your progress, stars and badges. It contains no passwords or account details.</p>
        {restoreError && (
          <p className="scratch-message msg-error" role="alert">
            {restoreError}
          </p>
        )}
        {plan && (
          <div className="restore-plan" role="region" aria-label="Restore preview" data-testid="restore-plan">
            <h3>This backup contains</h3>
            <ul>
              <li>{plural(plan.items.filter((i) => i.kind === 'scratch').length, 'Scratch project', 'Scratch projects')}</li>
              <li>{plural(plan.items.filter((i) => i.kind === 'python').length, 'Python program', 'Python programs')}</li>
              <li>{plural(plan.items.filter((i) => i.kind === 'web').length, 'web project', 'web projects')}</li>
              <li>{plan.learner ? `Progress for ${plural(Object.keys(plan.learner.completions).length, 'finished lesson', 'finished lessons')}, stars and badges` : 'No progress record'}</li>
            </ul>
            {plan.skipped.length > 0 && (
              <details>
                <summary>{plural(plan.skipped.length, 'thing', 'things')} in the file will be left out</summary>
                <ul>
                  {plan.skipped.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </details>
            )}
            {conflicts > 0 ? (
              <fieldset className="restore-mode">
                <legend>{plural(conflicts, 'project is', 'projects are')} already on this device. What should happen to them?</legend>
                <label>
                  <input type="radio" name="restore-mode" checked={mode === 'keep'} onChange={() => setMode('keep')} /> Keep the copies on this device (recommended)
                </label>
                <label>
                  <input type="radio" name="restore-mode" checked={mode === 'replace'} onChange={() => setMode('replace')} /> Replace them with the copies from the backup
                </label>
              </fieldset>
            ) : (
              <p>Nothing on this device will be replaced.</p>
            )}
            <p className="hint">Progress is combined: lessons, stars and badges from both are kept.</p>
            <div className="backup-tools">
              <button type="button" className="btn primary" onClick={() => void restore()} disabled={busy !== null} data-testid="restore-confirm">
                Restore now
              </button>
              <button type="button" className="btn" onClick={() => setPlan(null)}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>

      <section aria-labelledby="projects-h">
        <h2 id="projects-h">My projects</h2>
        <div className="tabs" role="tablist" aria-label="Project types">
          {tabs.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => onTabKey(e, i)}
              data-testid={`tab-${t.id}`}
            >
              <span aria-hidden="true">{t.icon}</span> {t.label} ({loaded ? counts[t.id] : '…'})
            </button>
          ))}
        </div>

        <div role="tabpanel" id="panel-scratch" aria-labelledby="tab-scratch" hidden={tab !== 'scratch'}>
          {projects === null && !error && <p>Loading…</p>}
          {projects && projects.length === 0 && <p>No saved Scratch projects yet. Use <Link to="/scratch-lab">Scratch Lab</Link> or a lesson with a Scratch workspace: your work saves here automatically.</p>}
          {projects && projects.length > 0 && (
            <table className="data-table projects-table">
              <thead>
                <tr>
                  <th scope="col">Project</th>
                  <th scope="col">Last saved</th>
                  <th scope="col">Size</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => {
                  const w = where(p.lessonId, '/scratch-lab');
                  return (
                    <tr key={p.lessonId}>
                      <th scope="row">{w ? <Link to={w.to}>{p.name}</Link> : p.name}</th>
                      <td>{new Date(p.updatedAt).toLocaleString()}</td>
                      <td>{fmtSize(p.size)}</td>
                      <td>
                        <button type="button" className="btn small" onClick={() => downloadBlob(`${safeFileName(p.name)}.sb3`, new Blob([p.data], { type: 'application/x.scratch.sb3' }))}>
                          ⬇ Download .sb3
                        </button>{' '}
                        <button type="button" className="btn small danger-outline" onClick={() => setConfirm({ kind: 'one', id: p.lessonId, name: p.name })}>
                          🗑 Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div role="tabpanel" id="panel-python" aria-labelledby="tab-python" hidden={tab !== 'python'}>
          {pyFiles && pyFiles.length === 0 && (
            <p>
              No saved Python programs yet. Use <Link to="/python-lab">Python Lab</Link>, a Foundation Program lesson, or a Young Innovators Python lesson.
            </p>
          )}
          {pyFiles && pyFiles.length > 0 && (
            <table className="data-table projects-table">
              <thead>
                <tr>
                  <th scope="col">Program</th>
                  <th scope="col">Last saved</th>
                  <th scope="col">Size</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pyFiles.map((p) => {
                  const w = where(p.slot, '/python-lab');
                  return (
                    <tr key={p.slot}>
                      <th scope="row">{w ? <Link to={w.to}>{p.name}</Link> : p.name}</th>
                      <td>{new Date(p.updatedAt).toLocaleString()}</td>
                      <td>{fmtSize(new Blob([p.code]).size)}</td>
                      <td>
                        <button type="button" className="btn small" onClick={() => downloadText(safePyName(p.name), p.code)}>
                          ⬇ Download .py
                        </button>{' '}
                        <button type="button" className="btn small danger-outline" onClick={() => setConfirm({ kind: 'py', id: p.slot, name: p.name })}>
                          🗑 Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div role="tabpanel" id="panel-web" aria-labelledby="tab-web" hidden={tab !== 'web'}>
          {webFiles && webFiles.length === 0 && (
            <p>
              No saved web projects yet. Use <Link to="/web-lab">Web Lab</Link> or a NextGen Coders Lab web lesson.
            </p>
          )}
          {webFiles && webFiles.length > 0 && (
            <table className="data-table projects-table">
              <thead>
                <tr>
                  <th scope="col">Project</th>
                  <th scope="col">Last saved</th>
                  <th scope="col">Size</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {webFiles.map((p) => {
                  const w = where(p.slot, '/web-lab');
                  return (
                    <tr key={p.slot}>
                      <th scope="row">{w ? <Link to={w.to}>{p.name}</Link> : p.name}</th>
                      <td>{new Date(p.updatedAt).toLocaleString()}</td>
                      <td>{fmtSize(filesSize(p.files))}</td>
                      <td>
                        <button type="button" className="btn small" onClick={() => downloadBlob(`${safeFileName(p.name)}.zip`, new Blob([makeZip(p.files)], { type: 'application/zip' }))}>
                          ⬇ Download .zip
                        </button>{' '}
                        <button type="button" className="btn small danger-outline" onClick={() => setConfirm({ kind: 'web', id: p.slot, name: p.name })}>
                          🗑 Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <section aria-labelledby="storage-h">
        <h2 id="storage-h">Storage</h2>
        <p>
          Space used by this site: {fmtSize(est.usage)} of about {fmtSize(est.quota)} available.{' '}
          {est.persisted ? 'This browser has agreed to keep the data (persistent storage).' : 'The browser may clear this data when space runs low.'}
        </p>
        {!est.persisted && (
          <button
            type="button"
            className="btn"
            onClick={() =>
              requestPersistence().then((ok) => {
                setMsg(ok ? 'The browser agreed to keep your data.' : 'The browser did not allow persistent storage. Use Download All My Work to keep a safe copy.');
                load();
              })
            }
          >
            Ask the browser to keep my data
          </button>
        )}
      </section>

      <section className="danger-zone" aria-labelledby="danger-h">
        <h2 id="danger-h">Manage data on this device</h2>
        {!dangerOpen ? (
          <button type="button" className="btn danger-outline" onClick={() => setDangerOpen(true)} data-testid="delete-all-start">
            Delete everything from this browser…
          </button>
        ) : (
          <div data-testid="delete-all-panel">
            <p>
              <strong>This will delete, from this browser only:</strong>
            </p>
            <ul>
              <li>{plural(counts.scratch, 'Scratch project', 'Scratch projects')}</li>
              <li>{plural(counts.python, 'Python program', 'Python programs')}</li>
              <li>{plural(counts.web, 'web project', 'web projects')}</li>
              <li>All lesson progress, stars, badges, activity answers and notes</li>
            </ul>
            <p>It cannot be undone. {total > 0 ? 'Download All My Work first if you might want any of it again.' : ''}</p>
            <div className="backup-tools">
              {total > 0 && (
                <button type="button" className="btn" onClick={() => void downloadAll()} disabled={busy !== null}>
                  ⬇ Download All My Work first
                </button>
              )}
              <button type="button" className="btn danger" onClick={() => setConfirm({ kind: 'all' })} data-testid="delete-all-continue">
                Continue to delete…
              </button>
              <button type="button" className="btn" onClick={() => setDangerOpen(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.kind === 'all' ? 'Really delete everything?' : 'Delete this project?'}
        message={
          confirm?.kind === 'all'
            ? `Last step: ${plural(total, 'project', 'projects')} and all your progress, stars, badges and answers will be deleted from this browser.`
            : `“${confirm && 'name' in confirm ? confirm.name : ''}” will be deleted from this browser.`
        }
        confirmLabel={confirm?.kind === 'all' ? 'Yes, delete everything' : 'Delete'}
        danger
        onConfirm={doConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
