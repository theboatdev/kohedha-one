import { randomUUID } from 'node:crypto';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { requireApiKey } from './apiKey.js';
import { sendError } from './errors.js';
import { v1Routes } from './routes.js';

/**
 * @param {object} deps
 * @param {{
 *   ping: () => Promise<void>,
 *   leads: import('./data/leads.js').LeadStore,
 *   proposals: import('./data/proposals.js').ProposalStore,
 * }} deps.database
 * @param {(lead: import('./data/leads.js').Lead) => Promise<void>} [deps.alert]
 * @param {{ max: number, windowMs: number }} [deps.limit]
 * @param {string} deps.apiKey
 * @param {import('pino').Logger} deps.logger
 */
export function buildApp({
  database,
  apiKey,
  logger,
  alert = async () => {},
  limit = { max: 10, windowMs: 10 * 60 * 1000 },
}) {
  const app = express();

  app.use(
    pinoHttp({
      logger,
      genReqId: () => randomUUID(),
      // No headers, bodies or addresses in the logs.
      serializers: {
        // References and proposal codes stay out of the logs.
        req: (req) => ({
          id: req.id,
          method: req.method,
          url: req.url.replace(/^(\/v1\/(leads|proposals))\/.+/, '$1/…'),
        }),
        res: (res) => ({ statusCode: res.statusCode }),
      },
    }),
  );
  app.use(helmet());

  app.get('/health', async (req, res) => {
    try {
      await database.ping();
    } catch (err) {
      req.log.error({ err }, 'database ping failed');
      sendError(res, 503, 'database_unavailable', 'The database is not reachable.');
      return;
    }
    res.json({ api: 'up', database: 'up' });
  });

  app.use('/v1', requireApiKey(apiKey), express.json({ limit: '10kb' }));
  app.use('/v1', v1Routes({ leads: database.leads, proposals: database.proposals, alert, limit }));

  app.use((req, res) => sendError(res, 404, 'not_found', 'Not found.'));

  app.use(
    /** @type {import('express').ErrorRequestHandler} */ (
      (err, req, res, _next) => {
        const status = err.status >= 400 && err.status < 500 ? err.status : 500;
        if (status === 500) req.log.error({ err }, 'request failed');
        sendError(
          res,
          status,
          status === 500 ? 'internal_error' : 'bad_request',
          status === 500 ? 'Something went wrong.' : 'The request could not be read.',
        );
      }
    ),
  );

  return app;
}
