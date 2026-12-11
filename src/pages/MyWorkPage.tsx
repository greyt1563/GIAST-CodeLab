import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StorageNotice } from '../components/StorageNotice';
import { ALL_LESSONS, lessonPath } from '../courses';
import { useTitle } from '../hooks/useTitle';
import { notifyProgress } from '../hooks/useProgress';
import { clearAll, deleteProject, listProjects, requestPersistence, storageEstimate, type StoredProject } from '../storage/db';
import { safeFileName } from '../storage/sb3';
import { deletePython, listPython, safePyName, type StoredPython } from '../python/files';
import { downloadBlob, downloadText } from '../utils/download';
import { deleteWeb, filesSize, listWeb, type StoredWeb } from '../weblab/files';
import { makeZip } from '../weblab/zip';

const fmtSize = (n?: number) => (n === undefined ? '?' : n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);

export function MyWorkPage() {
  useTitle('My work');
  const [projects, setProjects] = useState<StoredProject[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [est, setEst] = useState<{ usage?: number; quota?: number; persisted?: boolean }>({});
  const [pyFiles, setPyFiles] = useState<(StoredPython & { slot: string })[] | null>(null);
  const [webFiles, setWebFiles] = useState<(StoredWeb & { slot: string })[] | null>(null);
  const [confirm, setConfirm] = useState<null | { kind: 'one' | 'py' | 'web'; id: string; name: string } | { kind: 'all' }>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(() => {
    listProjects()
      .then((p) => {
        setProjects(p);
        setError(null);
      })
      .catch((e) => setError((e as Error).message));
    listPython()
      .then(setPyFiles)
      .catch(() => setPyFiles([]));
    listWeb()
      .then(setWebFiles)
      .catch(() => setWebFiles([]));
    storageEstimate().then(setEst);
  }, []);
  useEffect(load, [load]);

  const doConfirm = async () => {
    const c = confirm;
    setConfirm(null);
    try {
      if (c?.kind === 'one') {
        await deleteProject(c.id);
        setMsg(`Deleted "${c.name}".`);
      } else if (c?.kind === 'py') {
        await deletePython(c.id);
        setMsg(`Deleted "${c.name}".`);
      } else if (c?.kind === 'web') {
        await deleteWeb(c.id);
        setMsg(`Deleted "${c.name}".`);
      } else if (c?.kind === 'all') {
        await clearAll();
        notifyProgress();
        setMsg('All GIAST CodeLab data in this browser was deleted.');
      }
    } catch (e) {
      setMsg(`Could not delete: ${(e as Error).message}`);
    }
    load();
  };

  return (
    <div className="page my-work">
      <h1>My work</h1>
      <StorageNotice />
      {msg && (
        <p className="scratch-message msg-info" role="status">
          {msg}
        </p>
      )}
      {error && (
        <p className="scratch-message msg-error" role="alert">
          Browser storage is not available: {error}. Projects cannot be saved in this browser (for example in some private windows). You can still download your projects.
        </p>
      )}
      <h2>Saved Scratch projects</h2>
      {projects === null && !error && <p>Loading…</p>}
      {projects && projects.length === 0 && <p>No saved projects yet. Open a lesson and use its Scratch workspace: your work saves here automatically.</p>}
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
              const lesson = ALL_LESSONS.find((l) => l.id === p.lessonId);
              return (
                <tr key={p.lessonId}>
                  <th scope="row">{lesson ? <Link to={lessonPath(lesson)}>{p.name}</Link> : p.name}</th>
                  <td>{new Date(p.updatedAt).toLocaleString()}</td>
                  <td>{fmtSize(p.size)}</td>
                  <td>
                    <button type="button" className="btn small" onClick={() => downloadBlob(`${safeFileName(p.name)}.sb3`, new Blob([p.data], { type: 'application/x.scratch.sb3' }))}>
                      ⬇ Download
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
      <h2>Saved Python programs</h2>
      {pyFiles && pyFiles.length === 0 && (
        <p>
          No saved Python programs yet. Use <Link to="/python-lab">Python Lab</Link> a Foundation Program lesson, or a Young Innovators Python lesson (Weeks 58–63).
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
              const lesson = ALL_LESSONS.find((l) => l.id === p.slot);
              const to = lesson ? lessonPath(lesson) : p.slot === 'lab' ? '/python-lab' : null;
              return (
                <tr key={p.slot}>
                  <th scope="row">{to ? <Link to={to}>{p.name}</Link> : p.name}</th>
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
      <h2>Saved Web Lab projects</h2>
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
              const lesson = ALL_LESSONS.find((l) => l.id === p.slot);
              const to = lesson ? lessonPath(lesson) : p.slot === 'lab' ? '/web-lab' : null;
              return (
                <tr key={p.slot}>
                  <th scope="row">{to ? <Link to={to}>{p.name}</Link> : p.name}</th>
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
      <h2>Storage</h2>
      <p>
        Space used by this site: {fmtSize(est.usage)} of about {fmtSize(est.quota)} available.{' '}
        {est.persisted ? 'This browser has agreed to keep the data (persistent storage).' : 'The browser may clear this data when space runs low.'}
      </p>
      {!est.persisted && (
        <button type="button" className="btn" onClick={() => requestPersistence().then((ok) => { setMsg(ok ? 'The browser agreed to keep your data.' : 'The browser did not allow persistent storage. Download your projects to keep them safe.'); load(); })}>
          Ask the browser to keep my data
        </button>
      )}
      <h2>Delete everything</h2>
      <p>This removes all saved projects, answers, notes and progress from this browser. It cannot be undone.</p>
      <button type="button" className="btn danger" onClick={() => setConfirm({ kind: 'all' })}>
        Clear all my data
      </button>
      <ConfirmDialog
        open={!!confirm}
        title={confirm?.kind === 'all' ? 'Delete all your data?' : 'Delete this project?'}
        message={confirm?.kind === 'all' ? 'Every saved Scratch project, Python program, web project, answer, note and progress mark in this browser will be deleted.' : `"${confirm && 'name' in confirm ? confirm.name : ''}" will be deleted from this browser.`}
        confirmLabel="Delete"
        danger
        onConfirm={doConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
