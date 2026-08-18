/** @type {import('eslint').Linter.Config[]} */
import reactConfig from './react.mjs';

export default [
  ...reactConfig,
  {
    ignores: ['.next/**'],
  },
];
