import { describe, expect, it } from 'vitest';
import { summarise, weekStart } from '../src/summary.js';

describe('weekly summary', () => {
  it('starts on Monday, Sri Lanka time', () => {
    expect(weekStart(new Date('2026-12-30T10:00:00Z')).toISOString()).toBe(
      '2026-12-27T18:30:00.000Z',
    );
  });

  it('counts this week by source', () => {
    const since = new Date('2026-12-28T00:00:00Z');
    const now = new Date('2026-12-29T00:00:00Z');
    const old = new Date('2026-12-01T00:00:00Z');
    expect(
      summarise(
        [
          { source: { utmSource: 'instagram' }, createdAt: now, statusHistory: [] },
          { source: {}, createdAt: old, statusHistory: [{ status: 'won', at: now }] },
          { source: {}, createdAt: old, statusHistory: [] },
        ],
        since,
      ),
    ).toEqual({
      instagram: { requests: 1, proposalsSent: 0, won: 0 },
      direct: { requests: 0, proposalsSent: 0, won: 1 },
    });
  });
});
