import config from '@customer-ai/config/eslint/next';

export default [
  ...config,
  {
    ignores: ['next-env.d.ts', '.next/**'],
  },
];
