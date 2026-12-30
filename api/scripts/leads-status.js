import { STATUSES } from '@kohedha-one/shared/options';
import { withDatabase } from './open.js';

const [ref, status] = process.argv.slice(2);
const known = STATUSES.find((s) => s === status);

if (!ref || !known) {
  console.error(`Use: pnpm leads:status <ref> <${STATUSES.join('|')}>`);
  process.exitCode = 1;
} else {
  await withDatabase(async ({ leads }) => {
    if (!(await leads.setStatus(ref.toUpperCase(), known))) throw new Error(`No request ${ref}.`);
    console.log(`${ref.toUpperCase()} is now ${known}.`);
  });
}
