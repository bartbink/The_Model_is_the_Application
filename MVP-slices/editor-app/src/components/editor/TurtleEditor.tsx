import { useRef, useEffect, useCallback, useMemo } from 'react';
import Editor, { useMonaco, type OnMount } from '@monaco-editor/react';
import { useEditorStore } from '../../core/state/useEditorStore';
import { turtleLanguageDef, turtleTheme } from './turtleLanguage';
import * as monacoType from 'monaco-editor';

export function TurtleEditor() {
  const monaco = useMonaco();
  const editorRef = useRef<monacoType.editor.IStandaloneCodeEditor | null>(null);
  
  const turtleCode = useEditorStore(state => state.turtleCode);
  const updateTurtleCode = useEditorStore(state => state.updateTurtleCode);
  const syntaxError = useEditorStore(state => state.syntaxError);
  const context = useEditorStore(state => state.context);
  const selection = useEditorStore(state => state.selection);
  const graphEngine = useEditorStore(state => state.graphEngine);
  const graphVersion = useEditorStore(state => state.graphVersion);
  const turtleWordWrap = useEditorStore(state => state.turtleWordWrap);
  const setTurtleWordWrap = useEditorStore(state => state.setTurtleWordWrap);

  const prefixMap = useMemo(() => ({
    ...context.prefixes,
    ...Object.fromEntries(
      Array.from(turtleCode.matchAll(/@prefix\s+([A-Za-z][\w-]*):\s*<([^>]+)>\s*\./g))
        .map((match) => [match[1], match[2]])
    ),
  }), [context.prefixes, turtleCode]);

  const displayedTurtleCode = useMemo(() => {
    if (selection.type === 'graph') {
      return turtleCode;
    }

    void graphVersion;
    return graphEngine.serializeSubjectTurtle(selection.iri, context.baseIRI, prefixMap);
  }, [context.baseIRI, graphEngine, graphVersion, prefixMap, selection, turtleCode]);

  const isScopedToResource = selection.type !== 'graph';

  // Setup language and theme on mount
  useEffect(() => {
    if (monaco) {
      if (!monaco.languages.getLanguages().some(l => l.id === 'turtle')) {
        monaco.languages.register({ id: 'turtle' });
        monaco.languages.setMonarchTokensProvider('turtle', turtleLanguageDef);
        monaco.editor.defineTheme('turtle-dark', turtleTheme);

        // Basic autocomplete for prefixes and keywords (TKT-016)
        monaco.languages.registerCompletionItemProvider('turtle', {
          provideCompletionItems: (model, position) => {
            // Get the text from the start of the line to the cursor
            const textUntilPosition = model.getValueInRange({
              startLineNumber: position.lineNumber,
              startColumn: 1,
              endLineNumber: position.lineNumber,
              endColumn: position.column
            });

            // Very simple provider: always suggest prefixes
            const prefixes = Object.keys(context.prefixes).map(p => ({
              label: p + ':',
              kind: monaco.languages.CompletionItemKind.Keyword,
              insertText: p + ':',
              detail: context.prefixes[p]
            }));

            const keywords = ['@prefix', '@base', 'a'].map(k => ({
              label: k,
              kind: monaco.languages.CompletionItemKind.Keyword,
              insertText: k
            }));

            // Extract all words from the document for word-based autocomplete
            const text = model.getValue();
            const words = Array.from(new Set(text.match(/[a-zA-Z_]\w*/g) || []));
            const wordSuggestions = words.map(w => ({
              label: w,
              kind: monaco.languages.CompletionItemKind.Text,
              insertText: w
            }));

            // Only return suggestions if we are typing a word
            const match = textUntilPosition.match(/\S+$/);
            if (!match) return { suggestions: [] };

            const word = model.getWordUntilPosition(position);
            const range = {
              startLineNumber: position.lineNumber,
              endLineNumber: position.lineNumber,
              startColumn: word.startColumn,
              endColumn: word.endColumn
            };

            // Combine and remove exact duplicates by label
            const allSuggestions = [...prefixes, ...keywords, ...wordSuggestions];
            const uniqueSuggestions = Array.from(new Map(allSuggestions.map(item => [item.label, item])).values());

            const suggestions = uniqueSuggestions.map(s => ({
              ...s,
              range
            }));

            return { suggestions };
          }
        });
      }
    }
  }, [monaco, context.prefixes]);

  // Handle markers (diagnostics) for syntax errors (TKT-015)
  useEffect(() => {
    if (monaco && editorRef.current) {
      const model = editorRef.current.getModel();
      if (model) {
        if (syntaxError) {
          // Attempt to parse line number from N3 error (usually "Expected ... on line X.")
          const lineMatch = syntaxError.match(/line (\d+)/);
          const lineNumber = lineMatch ? parseInt(lineMatch[1], 10) : 1;

          const marker: monacoType.editor.IMarkerData = {
            message: syntaxError,
            severity: monaco.MarkerSeverity.Error,
            startLineNumber: lineNumber,
            startColumn: 1,
            endLineNumber: lineNumber,
            endColumn: 1000,
          };
          monaco.editor.setModelMarkers(model, 'turtle', [marker]);
        } else {
          // Clear markers
          monaco.editor.setModelMarkers(model, 'turtle', []);
        }
      }
    }
  }, [syntaxError, monaco]);

  const handleEditorMount: OnMount = (editor, monacoInstance) => {
    editorRef.current = editor;
    monacoInstance.editor.setTheme('turtle-dark');
  };

  const handleEditorChange = useCallback((value: string | undefined) => {
    if (value !== undefined && !isScopedToResource) {
      updateTurtleCode(value);
    }
  }, [isScopedToResource, updateTurtleCode]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
      <div style={toolbarStyle}>
        <label style={toggleLabelStyle}>
          <input
            type="checkbox"
            checked={turtleWordWrap}
            onChange={(event) => setTurtleWordWrap(event.target.checked)}
          />
          Wrap text
        </label>
      </div>
      <Editor
        key={selection.type === 'graph' ? 'graph' : `${selection.type}-${selection.iri}`}
        height="100%"
        defaultLanguage="turtle"
        defaultValue={displayedTurtleCode}
        onChange={handleEditorChange}
        onMount={handleEditorMount}
        options={{
          minimap: { enabled: false }, // Per MVP requirements, minimap is deferred
          fontSize: 13,
          fontFamily: 'monospace',
          lineNumbers: 'on',
          roundedSelection: false,
          scrollBeyondLastLine: false,
          readOnly: isScopedToResource,
          wordWrap: turtleWordWrap ? 'on' : 'off',
          theme: 'turtle-dark'
        }}
      />
    </div>
  );
}

const toolbarStyle = {
  height: '34px',
  flex: '0 0 34px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: '10px',
  padding: '0 10px',
  borderBottom: '1px solid var(--border)',
  backgroundColor: 'var(--bg-secondary)',
} satisfies React.CSSProperties;

const toggleLabelStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  color: 'var(--text-secondary)',
  fontSize: '13px',
  cursor: 'pointer',
  userSelect: 'none',
} satisfies React.CSSProperties;
