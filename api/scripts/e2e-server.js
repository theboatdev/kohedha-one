// The API on a throwaway database, for the Playwright tests only.
import { MongoMemoryServer } from 'mongodb-memory-server';
import { pino } from 'pino';
import { buildApp } from '../src/app.js';
import { connectMongo } from '../src/data/mongo.js';

const mongo = await MongoMemoryServer.create({ instance: { port: 27099, ip: '127.0.0.1' } });
const database = await connectMongo({ uri: mongo.getUri(), dbName: 'kohedha_one_web_e2e' });

// A made-up request and proposal for the private page.
const now = new Date();
await database.leads.saveOnce({
  ref: 'SEEDSEED22',
  clientRequestId: 'seed',
  event: {
    kind: 'Party',
    area: 'Negombo',
    date: '2099-01-01',
    size: 'Under 500',
    gates: '1',
    seller: 'Your team',
    presales: 'No, only at the gate',
  },
  contact: { name: 'Seed Person', phone: '+94770000001' },
  plan: 3,
  standard: true,
  source: {},
  status: 'new',
  statusHistory: [],
  createdAt: now,
  updatedAt: now,
});
await database.proposals.insert({
  code: 'e2e-proposal-code-000001',
  leadId: 'SEEDSEED22',
  plan: 3,
  priceLkr: 12345,
  notes: 'Test note',
  validUntil: '2099-01-01',
  createdAt: now,
});

const app = buildApp({ database, apiKey: String(process.env.API_KEY), logger: pino({ level: 'warn' }) });
const server = app.listen(Number(process.env.PORT));

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    server.close();
    await database.close();
    await mongo.stop();
    process.exit(0);
  });
}
