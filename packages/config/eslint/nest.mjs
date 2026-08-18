/** @type {import('eslint').Linter.Config[]} */
import base from './base.mjs';

export default [
  ...base,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
];
