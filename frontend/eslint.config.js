import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

const noFeatureOrAppImports = {
  group: ['@/features/*', '@/app/*'],
  message:
    'A feature cannot import another feature or the app shell. Promote shared code to components/, hooks/ or lib/.',
};

export default defineConfig(
  globalIgnores(['dist', 'src/client']),
  {
    extends: [
      js.configs.recommended,
      tseslint.configs.strict,
      tseslint.configs.stylistic,
    ],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      // We use `type` for props and unions everywhere; one keyword, not two.
      '@typescript-eslint/consistent-type-definitions': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
  {
    // shadcn primitives export variants alongside components by design
    files: ['src/components/ui/**'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    // Features are independent: shared code is promoted to components/, hooks/ or lib/.
    files: ['src/features/**'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: [noFeatureOrAppImports] },
      ],
    },
  },
  {
    // Shared building blocks sit below features and the app shell.
    files: ['src/components/**', 'src/hooks/**', 'src/lib/**'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              ...noFeatureOrAppImports,
              message:
                'Shared code cannot depend on features or the app shell.',
            },
          ],
        },
      ],
    },
  },
  {
    // Components render UI only: data access lives in hooks (type imports are fine).
    // Declared last: flat config replaces a rule's options, so this block repeats
    // the feature-boundary pattern for feature components.
    files: [
      'src/app/**/ui/**',
      'src/features/**/ui/**',
      'src/components/*.tsx',
    ],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@tanstack/react-query',
              message: 'Components render UI only: fetch in a hook.',
              allowTypeImports: true,
            },
            {
              name: '@/client',
              message: 'Components render UI only: call the API from a hook.',
              allowTypeImports: true,
            },
          ],
          patterns: [
            {
              group: ['@/client/*'],
              message: 'Components render UI only: call the API from a hook.',
              allowTypeImports: true,
            },
            noFeatureOrAppImports,
          ],
        },
      ],
    },
  },
);
