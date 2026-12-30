import { connectMongo } from '../src/data/mongo.js';
import { readEnv } from '../src/env.js';

/**
 * Runs one command against the database, then closes it.
 * @param {(database: Awaited<ReturnType<typeof connectMongo>>, env: ReturnType<typeof readEnv>) => Promise<void>} task
 */
export async function withDatabase(task) {
  try {
    const env = readEnv(process.env);
    const database = await connectMongo({ uri: env.MONGODB_URI, dbName: env.MONGODB_DB });
    try {
      await task(database, env);
    } finally {
      await database.close();
    }
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  }
}
