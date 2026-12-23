// ESLint "flat config": an array of config objects applied in order; later ones win.
import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import prettier from 'eslint-config-prettier'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

export default defineConfig(
  { ignores: ['**/node_modules/', '**/dist/', '**/coverage/'] },

  js.configs.recommended,

  // Type-aware rules: they ask the TypeScript compiler about types, so they can catch things
  // like un-awaited promises or comparisons that are always false.
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // The strict preset, except that numbers are fine in template strings: `+${modifier}`.
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        {
          allowNumber: true,
          allowAny: false,
          allowBoolean: false,
          allowNever: false,
          allowNullish: false,
          allowRegExp: false,
        },
      ],
    },
  },

  // React only: the rules of hooks, and accessibility checks on JSX (labels, alt text, roles).
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended, jsxA11y.flatConfigs.recommended],
  },

  // Plain JS config files are not part of any tsconfig, so skip the type-aware rules there.
  { files: ['**/*.js'], extends: [tseslint.configs.disableTypeChecked] },

  // Last: turn off every rule that only argues about formatting. Prettier owns formatting.
  prettier,
)
