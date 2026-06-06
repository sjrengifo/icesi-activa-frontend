import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import react from 'eslint-plugin-react'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

const SHARED_RULES = {
  'no-console':           'warn',
  'no-debugger':          'error',
  'eqeqeq':              ['error', 'always', { null: 'ignore' }],
  'no-duplicate-imports': 'error',
  'no-var':               'error',
  'prefer-const':         'error',
  'react/jsx-no-duplicate-props':   'error',
  'react/self-closing-comp':        'warn',
  'react/display-name':             'warn',
  'react/jsx-curly-brace-presence': ['warn', { props: 'never', children: 'never' }],
  'react-hooks/set-state-in-effect': 'off',
}

export default defineConfig([
  globalIgnores(['dist', 'node_modules', 'src/vite-env.d.ts']),

  // ── Bloque JS / JSX (legacy o leftover) ───────────────────────────────────
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    plugins: { react },
    settings: { react: { version: '19.0' } },
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      ...SHARED_RULES,
      'no-unused-vars': ['error', {
        varsIgnorePattern: '^[A-Z_]',
        argsIgnorePattern: '^_',
      }],
      // `react/prop-types` solo aplica al código JS legacy. En TS los tipos
      // de props lo reemplazan completamente (ver bloque TS de abajo).
      'react/prop-types':           'error',
      'react/no-unused-prop-types': 'warn',
    },
  },

  // ── Bloque TypeScript / TSX (estado actual del proyecto) ──────────────────
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    plugins: { react },
    settings: { react: { version: '19.0' } },
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
      globals: globals.browser,
    },
    rules: {
      ...SHARED_RULES,

      // TS hace prop-types innecesario.
      'react/prop-types':   'off',

      // Reemplazos TS-aware
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['error', {
        varsIgnorePattern: '^[A-Z_]',
        argsIgnorePattern: '^_',
        ignoreRestSiblings: true,
      }],

      // Reglas TS clave
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-empty-object-type': ['warn', { allowWithName: 'Props$' }],
      '@typescript-eslint/no-non-null-assertion': 'warn',
      '@typescript-eslint/ban-ts-comment': ['warn', {
        'ts-ignore': 'allow-with-description',
        'ts-expect-error': 'allow-with-description',
      }],
    },
  },
])
