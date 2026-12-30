import { MongoMemoryServer } from 'mongodb-memory-server';
import { pino } from 'pino';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { connectMongo } from '../src/data/mongo.js';

const apiKey = 'test-key-that-is-at-least-32-characters';
const logger = pino({ level: 'silent' });

/** @type {MongoMemoryServer} */
let mongo;
/** @type {Awaited<ReturnType<typeof connectMongo>>} */
let database;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  database = await connectMongo({ uri: mongo.getUri(), dbName: 'kohedha_one_web_test' });
}, 120_000);

afterAll(async () => {
  await database?.close();
  await mongo?.stop();
});

describe('GET /health', () => {
  it('says the API and database are up, without a key', async () => {
    const res = await request(buildApp({ database, apiKey, logger })).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ api: 'up', database: 'up' });
  });

  it('answers 503 in the error shape when the database is down', async () => {
    const down = { ...database, ping: () => Promise.reject(new Error('down')) };
    const res = await request(buildApp({ database: down, apiKey, logger })).get('/health');
    expect(res.status).toBe(503);
    expect(res.body.error).toMatchObject({ code: 'database_unavailable' });
    expect(res.body.error.requestId).toBeTruthy();
  });
});

describe('/v1', () => {
  it.each([undefined, '', 'wrong-key'])('refuses the key %j', async (key) => {
    const call = request(buildApp({ database, apiKey, logger })).get('/v1/anything');
    const res = await (key === undefined ? call : call.set('x-api-key', key));
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('unauthorized');
  });

  it('lets the right key through', async () => {
    const res = await request(buildApp({ database, apiKey, logger }))
      .get('/v1/anything')
      .set('x-api-key', apiKey);
    expect(res.status).toBe(404);
  });
});
