import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(['.next/**', '.next-e2e/**', 'next-env.d.ts']),
  {
    rules: {
      // Every page is a full load on purpose, so analytics only ever sees an
      // address with the reference and proposal code removed (src/lib/analytics.ts).
      '@next/next/no-html-link-for-pages': 'off',
      '@next/next/no-location-assign-relative-destination': 'off',
      'no-restricted-imports': [
        'error',
        { paths: [{ name: 'mongodb', message: 'Only the API talks to MongoDB.' }] },
      ],
    },
  },
]);
