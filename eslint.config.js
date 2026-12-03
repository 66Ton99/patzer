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
  // Ratchet ("драбинка"): a page or template is added to `files` ONLY after it
  // has been migrated to compose exclusively from `web/src/components/ui/**`,
  // and is NEVER removed from this list.
  {
    files: [
      'web/src/pages/ForgotPassword.tsx',
      'web/src/pages/GameAnalyzer.tsx',
      'web/src/pages/Home.tsx',
      'web/src/pages/Insights.tsx',
      'web/src/pages/Lab.tsx',
      'web/src/pages/Learn.tsx',
      'web/src/pages/Login.tsx',
      'web/src/pages/Openings.tsx',
      'web/src/pages/Plan.tsx',
      'web/src/pages/Play.tsx',
      'web/src/pages/PlayerProfile.tsx',
      'web/src/pages/Players.tsx',
      'web/src/pages/ResetPassword.tsx',
      'web/src/pages/Review.tsx',
      'web/src/pages/Settings.tsx',
      'web/src/pages/Setup.tsx',
      'web/src/pages/Signup.tsx',
      'web/src/pages/Train.tsx',
      'web/src/pages/VerifyEmail.tsx',
      'web/src/pages/admin/Invites.tsx',
      'web/src/pages/admin/System.tsx',
      'web/src/pages/admin/Users.tsx',
      'web/src/templates/AppLayoutTemplate.tsx',
      'web/src/templates/LabLayoutTemplate.tsx',
      'web/src/templates/PlayLayoutTemplate.tsx',
      'web/src/templates/PlaySetupTemplate.tsx',
      'web/src/templates/ReviewLayoutTemplate.tsx',
      'web/src/templates/SettingsLayoutTemplate.tsx',
      'web/src/pages/**/*.{ts,tsx}',
      'web/src/templates/**/*.{ts,tsx}',
    ],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      'react/forbid-elements': [
        'error',
        {
          forbid: [
            { element: 'div', message: 'Use <Stack>/<Card> from components/ui' },
            { element: 'span', message: 'Use <Text> from components/ui' },
            { element: 'section', message: 'Use <Section> from components/ui' },
            { element: 'button', message: 'Use <Button> from components/ui' },
            { element: 'input', message: 'Use <Field> from components/ui' },
            { element: 'select', message: 'Use <Field> from components/ui' },
            { element: 'textarea', message: 'Use <Field> from components/ui' },
            { element: 'option', message: 'Use <Field options={...}> from components/ui' },
            { element: 'label', message: 'Use <Field> from components/ui' },
            { element: 'fieldset', message: 'Use <ChoiceGroup> from components/ui' },
            { element: 'legend', message: 'Use <ChoiceGroup> from components/ui' },
            { element: 'form', message: 'Use <Form> from components/ui' },
            { element: 'p', message: 'Use <Text> from components/ui' },
            { element: 'h1', message: 'Use <Page title> or <Heading>' },
            { element: 'h2', message: 'Use <Heading> from components/ui' },
            { element: 'h3', message: 'Use <Heading level={3}> from components/ui' },
            { element: 'header', message: 'Use <Page> or <Stack as="header"> from components/ui' },
            { element: 'footer', message: 'Use <Stack as="footer"> from components/ui' },
            { element: 'aside', message: 'Use <Stack as="aside"> from components/ui' },
            { element: 'nav', message: 'Use <Stack as="nav"> from components/ui' },
            { element: 'main', message: 'Use layout primitives from components/ui' },
            { element: 'ul', message: 'Use <List> or <Stack as="ul"> from components/ui' },
            { element: 'ol', message: 'Use <List ordered> or <Stack as="ol"> from components/ui' },
            { element: 'li', message: 'Use <ListItem> or <Stack as="li"> from components/ui' },
            { element: 'table', message: 'Use <DataTable> from components/ui' },
            { element: 'thead', message: 'Use <DataTable> from components/ui' },
            { element: 'tbody', message: 'Use <DataTable> from components/ui' },
            { element: 'tr', message: 'Use <DataTable> from components/ui' },
            { element: 'th', message: 'Use <DataTable> from components/ui' },
            { element: 'td', message: 'Use <DataTable> from components/ui' },
            { element: 'a', message: 'Use <Button href={...}> from components/ui' },
            { element: 'code', message: 'Use <Text as="code"> from components/ui' },
            { element: 'kbd', message: 'Use <Text as="kbd"> from components/ui' },
            { element: 'hr', message: 'Use <Divider> from components/ui' },
            { element: 'img', message: 'Use media primitives from components/ui' },
            { element: 'svg', message: 'Use chart/icon primitives from components/ui' },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXAttribute[name.name="className"]',
          message: 'Tailwind-класи живуть у components/ui/*. Сторінка лише компонує.',
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'lucide-react',
              message: 'Icons go through components/ui/Icon.',
            },
          ],
        },
      ],
    },
  },
];
