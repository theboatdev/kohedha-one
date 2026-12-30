import { formatDate } from '@kohedha-one/shared/date';
import { withDatabase } from './open.js';

await withDatabase(async ({ leads }) => {
  const rows = await leads.latest(50);
  if (!rows.length) return console.log('No requests yet.');
  console.table(
    rows.map((l) => ({
      ref: l.ref,
      status: l.status,
      received: l.createdAt.toLocaleString('en-GB', { timeZone: 'Asia/Colombo' }),
      event: `${l.event.kind}, ${l.event.area}, ${formatDate(l.event.date)}`,
      people: l.event.size,
      plan: l.plan,
      name: l.contact.name,
      phone: l.contact.phone,
    })),
  );
});
