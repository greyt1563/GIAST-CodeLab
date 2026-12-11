import type { ColabEnvironment } from '../courses/types';
import { assetUrl } from '../utils/download';
import { COLAB_HOME, configuredColabUrl } from './colab';

export function ColabPanel({ env, onUsed }: { env: ColabEnvironment; onUsed?: () => void }) {
  const direct = configuredColabUrl(env.notebook);
  return (
    <section className="colab-panel" aria-label="Python notebook">
      <div className="colab-actions">
        <a className="btn primary" href={assetUrl(`notebooks/${env.notebook}`)} download={env.notebook} onClick={onUsed}>
          ⬇ Download notebook ({env.notebook})
        </a>
        {direct ? (
          <a className="btn" href={direct} target="_blank" rel="noopener noreferrer" onClick={onUsed}>
            Open in Colab ↗
          </a>
        ) : (
          <a className="btn" href={COLAB_HOME} target="_blank" rel="noopener noreferrer" onClick={onUsed}>
            Open Google Colab ↗
          </a>
        )}
      </div>
      <ol className="steps">
        {env.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p className="expected">
        <strong>What you should see:</strong> {env.expected}
      </p>
      <p className="hint">
        Google Colab is a free Google service and needs a Google account (for students, one managed by the school or a parent). The notebook installs the ColabTurtlePlus drawing library (version 2.2.1) in its first cell. GIAST CodeLab does not send anything to Colab: you choose to upload the notebook.
      </p>
    </section>
  );
}
