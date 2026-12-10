import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
export function CodeEditor({
  value,
  onChange,
  readOnly = false,
  language = 'plaintext',
  maxLength = 20000,
  defaultEnhanced = false,
  description = 'Texto para revisão humana. Seu código não será executado. Tab sai do editor.'
}) {
  const [enhanced, setEnhanced] = useState(defaultEnhanced);
  const [error, setError] = useState('');
  const host = useRef(null),
    editor = useRef(null),
    change = useRef(onChange),
    initial = useRef(value),
    applyingValue = useRef(false);
  const labelId = useId();
  useLayoutEffect(() => {
    change.current = onChange;
  }, [onChange]);
  useEffect(() => {
    if (!enhanced) return;
    let disposed = false,
      subscription;
    Promise.all([
      import('monaco-editor/esm/vs/editor/editor.api'),
      language === 'javascript'
        ? import('monaco-editor/esm/vs/basic-languages/javascript/javascript')
        : Promise.resolve()
    ])
      .then(([monaco, syntax]) => {
        if (disposed) return;
        if (
          syntax &&
          !monaco.languages
            .getLanguages()
            .some((item) => item.id === 'javascript')
        ) {
          monaco.languages.register({ id: 'javascript' });
          monaco.languages.setMonarchTokensProvider(
            'javascript',
            syntax.language
          );
          monaco.languages.setLanguageConfiguration('javascript', syntax.conf);
        }
        globalThis.MonacoEnvironment = { getWorker: () => new EditorWorker() };
        monaco.editor.defineTheme('devleague', {
          base: 'vs-dark',
          inherit: true,
          rules: [
            { token: 'comment', foreground: '989898' },
            { token: 'keyword', foreground: 'e3adb4' },
            { token: 'number', foreground: 'b7d99a' }
          ],
          colors: {
            'editor.background': '#0a0a0a',
            'editor.foreground': '#f1f1ef',
            'editorLineNumber.foreground': '#949494',
            'editorCursor.foreground': '#f1f1ef',
            'editor.selectionBackground': '#484848',
            'editor.lineHighlightBackground': '#151515',
            focusBorder: '#e6b7bf'
          }
        });
        editor.current = monaco.editor.create(host.current, {
          value: initial.current,
          language,
          readOnly,
          automaticLayout: true,
          minimap: { enabled: false },
          // 0.55.1 leaves WordHighlighter's delayed promise unhandled on disposal.
          // Syntax highlighting stays enabled; optional occurrence scans do not.
          occurrencesHighlight: 'off',
          fontSize: 14,
          tabFocusMode: true,
          ariaLabel: 'Código da solução',
          theme: 'devleague',
          scrollBeyondLastLine: false
        });
        subscription = editor.current.onDidChangeModelContent(() => {
          if (!applyingValue.current) change.current((initial.current = editor.current.getValue()));
        });
      })
      .catch(() => {
        if (!disposed) {
          setError(
            'Editor avançado indisponível. O editor de texto continua disponível.'
          );
          setEnhanced(false);
        }
      });
    return () => {
      disposed = true;
      subscription?.dispose();
      const model = editor.current?.getModel();
      editor.current?.dispose();
      model?.dispose();
      editor.current = null;
    };
  }, [enhanced, readOnly, language]);
  // Commit controlled values before the next input/paint, so an older passive
  // effect cannot reset Monaco's current edit and cursor during rapid typing.
  useLayoutEffect(() => {
    initial.current = value;
    if (editor.current && editor.current.getValue() !== value) {
      applyingValue.current = true;
      try { editor.current.setValue(value); }
      finally { applyingValue.current = false; }
    }
  }, [value]);
  return (
    <div className="code-input">
      <label id={labelId} htmlFor={`${labelId}-input`}>
        Código da solução
      </label>
      <p className="muted">{description}</p>
      <button
        className="button quiet"
        type="button"
        onClick={() => {
          setError('');
          setEnhanced(!enhanced);
        }}
      >
        {enhanced ? 'Usar editor de texto' : 'Usar Monaco'}
      </button>
      {enhanced ? (
        <div className="monaco-host" ref={host} aria-labelledby={labelId} />
      ) : (
        <textarea
          id={`${labelId}-input`}
          aria-labelledby={labelId}
          rows={12}
          maxLength={maxLength}
          value={value}
          readOnly={readOnly}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
        />
      )}
      {error && <p role="status">{error}</p>}
    </div>
  );
}
