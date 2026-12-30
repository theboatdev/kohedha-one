import { summarise, weekStart } from '../src/summary.js';
import { withDatabase } from './open.js';

await withDatabase(async ({ leads }) => {
  const since = weekStart();
  const bySource = summarise(await leads.activeSince(since), since);
  console.log(`Since Monday ${since.toLocaleDateString('en-GB', { timeZone: 'Asia/Colombo' })}`);
  if (!Object.keys(bySource).length) return console.log('Nothing yet this week.');
  console.table(bySource);
});
