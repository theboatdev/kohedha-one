import { todayInColombo } from '@kohedha-one/shared/date';

/** Midnight on Monday, Sri Lanka time, for the week `now` is in. */
export function weekStart(now = new Date()) {
  const today = new Date(`${todayInColombo(now)}T00:00:00+05:30`);
  const weekday = new Date(`${todayInColombo(now)}T00:00:00Z`).getUTCDay();
  return new Date(today.getTime() - ((weekday + 6) % 7) * 86_400_000);
}

/**
 * @param {Pick<import('./data/leads.js').Lead, 'source' | 'createdAt' | 'statusHistory'>[]} leads
 * @param {Date} since
 */
export function summarise(leads, since) {
  /** @type {Record<string, { requests: number, proposalsSent: number, won: number }>} */
  const bySource = {};
  for (const lead of leads) {
    /** @param {string} status */
    const reached = (status) =>
      lead.statusHistory.some((h) => h.status === status && h.at >= since);
    const counts = {
      requests: lead.createdAt >= since ? 1 : 0,
      proposalsSent: reached('proposal_sent') ? 1 : 0,
      won: reached('won') ? 1 : 0,
    };
    if (!counts.requests && !counts.proposalsSent && !counts.won) continue;
    const row = (bySource[lead.source.utmSource || 'direct'] ??= {
      requests: 0,
      proposalsSent: 0,
      won: 0,
    });
    row.requests += counts.requests;
    row.proposalsSent += counts.proposalsSent;
    row.won += counts.won;
  }
  return bySource;
}
