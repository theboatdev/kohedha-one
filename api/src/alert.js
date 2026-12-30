import { formatDate } from '@kohedha-one/shared/date';

/**
 * Tells the team about a new request. The message carries no name or phone:
 * read those with `pnpm leads:list`.
 * @param {string} webhookUrl
 */
export function webhookAlert(webhookUrl) {
  /** @param {import('./data/leads.js').Lead} lead */
  return async ({ ref, plan, standard, event }) => {
    if (!webhookUrl) return;
    const text = `New request ${ref}: ${event.kind}, ${event.area}, ${formatDate(event.date)}, ${event.size}, Plan ${plan}${standard ? '' : ', price by hand'}`;
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) throw new Error(`Alert webhook answered ${res.status}`);
  };
}
