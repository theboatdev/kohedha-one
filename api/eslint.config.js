import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['.mongo-data/**'] },
  js.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
  },
  {
    files: ['**/*.js'],
    ignores: ['src/data/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [{ name: 'mongodb', message: 'Only api/src/data/ may use the driver.' }] },
      ],
    },
  },
];
