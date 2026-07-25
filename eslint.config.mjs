// @ts-check
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

/**
 * Packages the domain layer is forbidden from importing. The whole point of
 * the architecture is that domain rules are plain TypeScript — testable with
 * `new`, with no container, no database and no network. This rule is what
 * keeps that true once the codebase grows; convention alone does not survive.
 */
const FRAMEWORK_PACKAGES = [
  '@nestjs/*',
  'ioredis',
  'drizzle-orm',
  'drizzle-orm/*',
  'pg',
  'pino',
  'pino-*',
  'nestjs-pino',
  'express',
  'class-validator',
  'class-transformer',
];

/** Layers that sit *outside* the domain and must never be imported by it. */
const OUTER_LAYERS = [
  '**/infrastructure/**',
  '**/presentation/**',
  '**/application/**',
];

export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**', 'drizzle/**'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/explicit-member-accessibility': [
        'error',
        { accessibility: 'no-public' },
      ],
    },
  },
  {
    // The architectural boundary.
    files: ['src/**/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: FRAMEWORK_PACKAGES,
              message:
                'The domain layer must stay framework-free. Define a port in domain/ports and implement it in infrastructure/ instead.',
            },
            {
              group: OUTER_LAYERS,
              message:
                'The domain layer must not depend on outer layers. Dependencies point inward only.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.spec.ts', '**/*.test.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
);
