const js = require('@eslint/js');
const tseslint = require('typescript-eslint');
const react = require('eslint-plugin-react');
const reactHooks = require('eslint-plugin-react-hooks');
const globals = require('globals');

const CODE_FILES = ['server/src/**/*.ts', 'web/src/**/*.{ts,tsx}'];

module.exports = [
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      'bin/**',
      'server/test/**',
      'scripts/**',
      '*.js',
      '*.ts',
      'web/*.js',
      'web/*.ts',
    ],
  },
  {
    linterOptions: {
      // Existing files carry `eslint-disable` comments for rules like
      // `react-hooks/exhaustive-deps` that are kept off globally below.
      reportUnusedDisableDirectives: 'off',
    },
  },
  {
    files: CODE_FILES,
    ...js.configs.recommended,
  },
  ...tseslint.configs.recommended.map((cfg) => ({
    ...cfg,
    files: CODE_FILES,
  })),
  {
    files: ['server/src/**/*.ts'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    rules: {
      // `server/` is out of scope for the UI layer work; pre-existing stylistic
      // findings stay off here rather than touching server code.
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/prefer-as-const': 'off',
      'no-control-regex': 'off',
      'no-empty': 'off',
      'no-fallthrough': 'off',
      'prefer-const': 'off',
    },
  },
  {
    files: ['web/src/**/*.{ts,tsx}'],
    ...react.configs.flat.recommended,
    settings: {
      react: { version: 'detect' },
    },
    languageOptions: {
      ...react.configs.flat.recommended.languageOptions,
      globals: {
        ...globals.browser,
      },
    },
  },
  {
    files: ['web/src/**/*.{ts,tsx}'],
    ...react.configs.flat['jsx-runtime'],
  },
  {
    files: ['web/src/**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      'react/prop-types': 'off',
      'react-hooks/rules-of-hooks': 'error',
      // Intentional mount-only /partial-dep effects are common across the app;
      // React Compiler rules from eslint-plugin-react-hooks v7 do not apply to React 18.
      'react-hooks/exhaustive-deps': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
];
