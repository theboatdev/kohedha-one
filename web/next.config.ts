import type { NextConfig } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';

export default function config(phase: string): NextConfig {
  // `next typegen` (part of typecheck) loads the config in the build phase too.
  const building = phase === PHASE_PRODUCTION_BUILD && !process.argv.includes('typegen');
  if (building && !process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) {
    throw new Error('NEXT_PUBLIC_WHATSAPP_NUMBER is missing. A production build needs it.');
  }
  return {
    poweredByHeader: false,
    distDir: process.env.NEXT_DIST_DIR || '.next',
    async headers() {
      return [
        {
          // A private proposal must not be indexed, cached or passed on as a referrer.
          source: '/p/:code',
          headers: [
            { key: 'Referrer-Policy', value: 'no-referrer' },
            { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
            { key: 'Cache-Control', value: 'no-store' },
          ],
        },
      ];
    },
  };
}
