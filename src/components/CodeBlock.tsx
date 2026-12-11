/**
 * A formatted code example: language label, line numbers, syntax colours,
 * "Copy Code" (exact text, with indentation and new lines) and, when the
 * lesson can run it, "Run This".
 */
import { useMemo, useState } from 'react';
import type { CodeExample } from '../courses/types';
import { highlight, tokenLines } from '../utils/highlight';

const LANG_LABEL: Record<CodeExample['language'], string> = { python: 'Python', javascript: 'JavaScript', html: 'HTML', css: 'CSS' };

/** Copy text to the clipboard, with a fallback for browsers that block the Clipboard API. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the fallback */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand?.('copy') ?? false;
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export function CodeBlock({ example, onRun, runHint }: { example: CodeExample; onRun?: (ex: CodeExample) => void; runHint?: string }) {
  const [copied, setCopied] = useState<null | 'ok' | 'failed'>(null);
  const lines = useMemo(() => tokenLines(highlight(example.code.replace(/\n$/, ''), example.language)), [example]);
  const label = LANG_LABEL[example.language];
  const doCopy = async () => {
    const ok = await copyText(example.code);
    setCopied(ok ? 'ok' : 'failed');
    window.setTimeout(() => setCopied(null), 4000);
  };
  return (
    <figure className="code-example" data-testid="code-example">
      <figcaption className="code-example-head">
        <span className="code-lang">{label}</span>
        <span className="code-title">{example.title}</span>
        <span className="code-actions">
          <button type="button" className="btn small" onClick={() => void doCopy()} aria-label={`Copy Code: ${example.title}`}>
            📋 Copy Code
          </button>
          {onRun && (
            <button type="button" className="btn small run" onClick={() => onRun(example)} aria-label={`Run This: ${example.title}`}>
              ▶ Run This
            </button>
          )}
        </span>
      </figcaption>
      <pre className={`code-view lang-${example.language}`} tabIndex={0} aria-label={`${label} code: ${example.title}`}>
        <code>
          {lines.map((toks, i) => (
            <span key={i} className="code-line">
              <span className="ln" aria-hidden="true">
                {i + 1}
              </span>
              <span className="lc">
                {toks.length === 0
                  ? null
                  : toks.map((t, j) =>
                      t.kind === 'plain' ? (
                        t.text
                      ) : (
                        <span key={j} className={`tk-${t.kind}`}>
                          {t.text}
                        </span>
                      ),
                    )}
              </span>
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
      <p className="code-status" role="status" aria-live="polite">
        {copied === 'ok' ? '✓ Copied! Paste it into the editor with Ctrl+V.' : copied === 'failed' ? 'Copying was blocked by your browser. Select the code and press Ctrl+C instead.' : ''}
      </p>
      {example.sampleInputs && example.sampleInputs.length > 0 && (
        <p className="hint">
          When the program asks, try typing:{' '}
          {example.sampleInputs.map((a, i) => (
            <span key={i}>
              {i > 0 && ', '}
              <code>{a}</code>
            </span>
          ))}
        </p>
      )}
      {example.note && <p className="hint">{example.note}</p>}
      {runHint && <p className="hint">{runHint}</p>}
    </figure>
  );
}
