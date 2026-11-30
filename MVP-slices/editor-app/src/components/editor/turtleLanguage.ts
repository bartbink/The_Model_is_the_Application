import type * as monaco from 'monaco-editor';

// A simple Monarch language definition for Turtle
export const turtleLanguageDef: monaco.languages.IMonarchLanguage = {
  ignoreCase: false,
  defaultToken: 'invalid',

  keywords: [
    'a', 'true', 'false'
  ],

  operators: [
    '.', ';', ','
  ],

  tokenizer: {
    root: [
      // Directives
      [/\[@\]prefix\s+[^:]+:\s+<[^>]+>\s*\./, 'keyword.directive'],
      [/\[@\]base\s+<[^>]+>\s*\./, 'keyword.directive'],
      [/PREFIX\s+[^:]+:\s+<[^>]+>/, 'keyword.directive'],
      [/BASE\s+<[^>]+>/, 'keyword.directive'],

      // URIs
      [/<[^>]+>/, 'string.uri'],

      // Prefixed names
      [/[a-zA-Z_][a-zA-Z0-9_-]*:/, 'type.identifier'],
      [/:[a-zA-Z_][a-zA-Z0-9_-]*/, 'identifier'],

      // Keywords
      [/[a-zA-Z_]\w*/, {
        cases: {
          '@keywords': 'keyword',
          '@default': 'identifier'
        }
      }],

      // Literals
      [/".*?"/, 'string'],
      [/'.*?'/, 'string'],

      // Numbers
      [/\b\d+\.\d+\b/, 'number.float'],
      [/\b\d+\b/, 'number'],

      // Whitespace and comments
      { include: '@whitespace' },

      // Delimiters
      [/[.,;]/, 'delimiter'],
      [/[[\]()]/, '@brackets'],
    ],

    whitespace: [
      [/[ \t\r\n]+/, 'white'],
      [/#.*$/, 'comment']
    ]
  }
};

export const turtleTheme: monaco.editor.IStandaloneThemeData = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'keyword.directive', foreground: 'C586C0', fontStyle: 'bold' },
    { token: 'string.uri', foreground: 'CE9178' },
    { token: 'type.identifier', foreground: '4EC9B0' },
    { token: 'identifier', foreground: '9CDCFE' },
    { token: 'comment', foreground: '6A9955' },
    { token: 'string', foreground: 'CE9178' },
    { token: 'number', foreground: 'B5CEA8' },
    { token: 'keyword', foreground: '569CD6' }
  ],
  colors: {
    'editor.background': '#1e1e1e'
  }
};
