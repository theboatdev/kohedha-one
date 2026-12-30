import { createInterface } from 'node:readline/promises';
import { isRealDate, todayInColombo } from '@kohedha-one/shared/date';
import { newProposalCode } from '../src/ids.js';
import { withDatabase } from './open.js';

const ref = process.argv[2]?.toUpperCase();

if (!ref) {
  console.error('Use: pnpm proposal:new <ref>');
  process.exitCode = 1;
} else {
  await withDatabase(async ({ leads, proposals }, env) => {
    const lead = await leads.findByRef(ref);
    if (!lead) throw new Error(`No request ${ref}.`);
    console.log(
      `${lead.event.kind}, ${lead.event.area}, ${lead.event.date}, ${lead.event.size}, ${lead.event.gates} gate(s), Plan ${lead.plan}`,
    );

    const terminal = createInterface({ input: process.stdin, output: process.stdout });
    try {
      const price = Number((await terminal.question('Price in LKR (whole number): ')).replace(/,/g, ''));
      if (!Number.isInteger(price) || price <= 0) throw new Error('The price must be a whole number.');
      const validUntil = (await terminal.question('Valid until (YYYY-MM-DD): ')).trim();
      if (!isRealDate(validUntil) || validUntil < todayInColombo()) {
        throw new Error('Give a date from today on, as YYYY-MM-DD.');
      }
      const notes = (await terminal.question('Notes the client will see (optional): ')).trim();

      const code = newProposalCode();
      await proposals.insert({
        code,
        leadId: lead.ref,
        plan: lead.plan,
        priceLkr: price,
        notes,
        validUntil,
        createdAt: new Date(),
      });
      console.log(`\n${new URL(`/p/${code}`, env.SITE_URL).href}`);
      console.log(`Once you've sent it: pnpm leads:status ${lead.ref} proposal_sent`);
    } finally {
      terminal.close();
    }
  });
}
