import { MongoClient } from 'mongodb';
import { leadStore } from './leads.js';
import { proposalStore } from './proposals.js';

/**
 * Only this folder may import the MongoDB driver.
 * @param {{ uri: string, dbName: string }} options
 */
export async function connectMongo({ uri, dbName }) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  const db = client.db(dbName);
  const leads = leadStore(db);
  const proposals = proposalStore(db);
  await Promise.all([leads.createIndexes(), proposals.createIndexes()]);

  return {
    db,
    leads,
    proposals,
    ping: async () => {
      await db.command({ ping: 1 }, { timeoutMS: 2000 });
    },
    close: () => client.close(),
  };
}
