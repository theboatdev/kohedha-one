import { pino } from 'pino';
import { webhookAlert } from './alert.js';
import { buildApp } from './app.js';
import { connectMongo } from './data/mongo.js';
import { readEnv } from './env.js';

const logger = pino();

try {
  const env = readEnv(process.env);
  const database = await connectMongo({ uri: env.MONGODB_URI, dbName: env.MONGODB_DB });
  const app = buildApp({
    database,
    apiKey: env.API_KEY,
    logger,
    alert: webhookAlert(env.LEAD_ALERT_WEBHOOK_URL),
  });

  const server = app.listen(env.PORT, (err) => {
    if (err) throw err;
    logger.info(`API listening on port ${env.PORT}`);
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      server.close(() => database.close().then(() => process.exit(0)));
    });
  }
} catch (err) {
  logger.fatal({ err }, 'API could not start');
  process.exit(1);
}
