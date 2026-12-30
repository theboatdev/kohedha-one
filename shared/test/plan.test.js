import { describe, expect, it } from 'vitest';
import { suggestPlan } from '../plan.js';

const event = { seller: 'My team', size: 'Under 500', gates: '1', area: 'Negombo' };

describe('suggestPlan', () => {
  it.each([
    ['My team', 1],
    ['Mine, with your manager', 2],
    ['Your team', 3],
  ])('%s gives plan %i', (seller, plan) => {
    expect(suggestPlan({ ...event, seller }).plan).toBe(plan);
  });

  it.each(['Negombo', 'Down South'])('is standard for a small one-gate event in %s', (area) => {
    expect(suggestPlan({ ...event, area }).standard).toBe(true);
  });

  it.each([
    { size: '500 to 1,000' },
    { size: 'Over 1,000' },
    { size: 'Not sure' },
    { gates: '2' },
    { gates: '3 or more' },
    { area: 'Colombo' },
    { area: 'Somewhere else' },
  ])('is priced by hand for %j', (change) => {
    expect(suggestPlan({ ...event, ...change }).standard).toBe(false);
  });
});
