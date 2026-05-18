import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import react from 'eslint-plugin-react'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'node_modules']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    plugins: { react },
    settings: {
      react: { version: '19.0' },
    },
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // ── Calidad general ──────────────────────────────────────────────
      'no-unused-vars':       ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' }],
      'no-console':           'warn',
      'no-debugger':          'error',
      'eqeqeq':              ['error', 'always', { null: 'ignore' }],
      'no-duplicate-imports': 'error',
      'no-var':               'error',
      'prefer-const':         'error',

      // ── React ────────────────────────────────────────────────────────
      'react/prop-types':               'error',
      'react/jsx-no-duplicate-props':   'error',
      'react/self-closing-comp':        'warn',
      'react/display-name':             'warn',
      'react/no-unused-prop-types':     'warn',
      'react/jsx-curly-brace-presence': ['warn', { props: 'never', children: 'never' }],

      // ── React Hooks ──────────────────────────────────────────────────
      'react-hooks/set-state-in-effect': 'off',
    },
  },
])
