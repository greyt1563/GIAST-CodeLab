/**
 * Python code editor (CodeMirror 6, bundled and self-hosted by Vite).
 * Tab indents inside the editor; press Esc then Tab to move focus out.
 * Ctrl+Enter / Cmd+Enter runs the code, only while the editor has focus.
 * Long lines wrap inside the editor (indentation is kept on the wrapped part),
 * so nothing is hidden past the right edge on small screens.
 */
import { indentWithTab } from '@codemirror/commands';
import { python } from '@codemirror/lang-python';
import { EditorState, StateEffect, StateField, type Extension } from '@codemirror/state';
import { Decoration, EditorView, keymap, type DecorationSet } from '@codemirror/view';
import { basicSetup } from 'codemirror';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface CodeEditorHandle {
  getCode(): string;
  setCode(code: string): void;
  focus(): void;
}

interface Props {
  initialCode: string;
  onChange(code: string): void;
  onRun(): void;
  /** Shift+Enter (notebook cells: run and go to the next cell). A new line when omitted. */
  onRunNext?(): void;
  label: string;
  /** Line to highlight after an error (1-based). */
  errorLine?: number | null;
  /** Language support; Python when omitted (Web Lab passes HTML, CSS or JavaScript). */
  language?: Extension;
  /** Indent width (4 for Python, 2 for web files). */
  tabSize?: number;
  /** data-testid of the editor box. */
  testId?: string;
  /** Wrap long lines (default true). */
  wrap?: boolean;
}

const theme = EditorView.theme({
  '&': { fontSize: '15px', height: '100%', backgroundColor: '#fff' },
  '.cm-scroller': { fontFamily: "ui-monospace, 'Cascadia Mono', Menlo, Consolas, monospace", lineHeight: '1.55' },
  '.cm-content': { caretColor: '#1d2433' },
  '&.cm-focused': { outline: 'none' },
  '.cm-gutters': { backgroundColor: '#f3f4f8', color: '#4a5468', borderRight: '1px solid #dfe3ea' },
  '.cm-activeLine': { backgroundColor: '#f5f7ff' },
  '.cm-activeLineGutter': { backgroundColor: '#e6e9fb' },
  '.cm-error-line': { backgroundColor: '#fdecea' },
  '&.cm-lineWrapping .cm-line, .cm-lineWrapping .cm-line': { wordBreak: 'break-word' },
});

/** Highlights the line a Python error points at. Cleared when the code changes. */
const setErrorLine = StateEffect.define<number | null>();
const errorLineField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    let next = tr.docChanged ? Decoration.none : deco.map(tr.changes);
    for (const e of tr.effects) {
      if (!e.is(setErrorLine)) continue;
      const n = e.value;
      next = n && n >= 1 && n <= tr.state.doc.lines ? Decoration.set([Decoration.line({ class: 'cm-error-line' }).range(tr.state.doc.line(n).from)]) : Decoration.none;
    }
    return next;
  },
  provide: (f) => EditorView.decorations.from(f),
});

export const CodeEditor = forwardRef<CodeEditorHandle, Props>(function CodeEditor({ initialCode, onChange, onRun, onRunNext, label, errorLine, language, tabSize = 4, testId = 'python-editor', wrap = true }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const handlers = useRef({ onChange, onRun, onRunNext });
  handlers.current = { onChange, onRun, onRunNext };

  useEffect(() => {
    if (!host.current) return;
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: initialCode,
        extensions: [
          keymap.of([
            { key: 'Mod-Enter', preventDefault: true, run: () => (handlers.current.onRun(), true) },
            { key: 'Shift-Enter', run: () => (handlers.current.onRunNext ? (handlers.current.onRunNext(), true) : false) },
            indentWithTab,
          ]),
          basicSetup,
          language ?? python(),
          EditorState.tabSize.of(tabSize),
          ...(wrap ? [EditorView.lineWrapping] : []),
          theme,
          errorLineField,
          EditorView.contentAttributes.of({ 'aria-label': label, spellcheck: 'false', autocapitalize: 'off', autocorrect: 'off' }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) handlers.current.onChange(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    return () => {
      v.destroy();
      view.current = null;
    };
    // The editor is created once; later code changes go through setCode().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    view.current?.dispatch({ effects: setErrorLine.of(errorLine ?? null) });
  }, [errorLine]);

  useImperativeHandle(ref, () => ({
    getCode: () => view.current?.state.doc.toString() ?? '',
    setCode: (code: string) => {
      const v = view.current;
      if (!v) return;
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: code } });
    },
    focus: () => view.current?.focus(),
  }));

  return <div ref={host} className="py-editor" data-testid={testId} />;
});
