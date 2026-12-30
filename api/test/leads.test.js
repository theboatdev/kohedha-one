import { MongoMemoryServer } from 'mongodb-memory-server';
import { pino } from 'pino';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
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

beforeEach(async () => {
  await database.db.collection('leads').deleteMany({});
  await database.db.collection('proposals').deleteMany({});
});

const body = () => ({
  clientRequestId: crypto.randomUUID(),
  event: {
    kind: 'Party',
    area: 'Negombo',
    date: '2099-01-01',
    size: 'Under 500',
    gates: '1',
    seller: 'Your team',
    presales: 'Yes, or passes',
  },
  contact: { name: 'Test Person', phone: '077 123 4567' },
  source: { utmSource: 'instagram', landingPath: '/report' },
});

/** @param {Partial<Parameters<typeof buildApp>[0]>} [deps] */
const api = (deps = {}) => {
  const app = buildApp({ database, apiKey, logger, ...deps });
  return {
    post: (/** @type {object} */ data, ip = '203.0.113.1') =>
      request(app).post('/v1/leads').set('x-api-key', apiKey).set('x-visitor-ip', ip).send(data),
    get: (/** @type {string} */ path) => request(app).get(path).set('x-api-key', apiKey),
  };
};

const count = () => database.db.collection('leads').countDocuments();

describe('POST /v1/leads', () => {
  it('saves the lead, works out the plan and alerts the team', async () => {
    const alert = vi.fn(async () => {});
    const res = await api({ alert }).post(body());
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ plan: 3, standard: true });
    expect(res.body.ref).toMatch(/^[A-Z2-9]{10}$/);
    expect(alert).toHaveBeenCalledTimes(1);

    const saved = await database.leads.findByRef(res.body.ref);
    expect(saved).toMatchObject({ status: 'new', contact: { phone: '+94771234567' } });
    expect(JSON.stringify(saved)).not.toContain('203.0.113.1');
  });

  it('makes one lead from a double tap', async () => {
    const alert = vi.fn(async () => {});
    const app = api({ alert });
    const data = body();
    const [a, b] = await Promise.all([app.post(data), app.post(data)]);
    expect(a.body.ref).toBe(b.body.ref);
    expect(await count()).toBe(1);
    expect(alert).toHaveBeenCalledTimes(1);
  });

  it('keeps the lead when the alert fails', async () => {
    const res = await api({ alert: () => Promise.reject(new Error('no')) }).post(body());
    expect(res.status).toBe(201);
    expect(await count()).toBe(1);
  });

  it.each([
    ['invalid_phone', { contact: { name: 'A', phone: '123' } }],
    ['invalid_companyUrl', { companyUrl: 'http://spam.example' }],
  ])('answers %s and saves nothing', async (code, change) => {
    const res = await api().post({ ...body(), ...change });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe(code);
    expect(await count()).toBe(0);
  });

  it('limits one visitor, not the others', async () => {
    const app = api({ limit: { max: 2, windowMs: 60_000 } });
    await app.post(body());
    await app.post(body());
    expect((await app.post(body())).status).toBe(429);
    expect((await app.post(body(), '203.0.113.2')).status).toBe(201);
  });
});

describe('GET /v1/leads/:ref', () => {
  it('never returns the name or phone', async () => {
    const app = api();
    const { body: saved } = await app.post(body());
    const res = await app.get(`/v1/leads/${saved.ref}`);
    expect(Object.keys(res.body).sort()).toEqual(['event', 'plan', 'ref', 'standard']);
    expect(JSON.stringify(res.body)).not.toMatch(/Test Person|771234567/);
  });
});

describe('GET /v1/proposals/:code', () => {
  /** @param {string} validUntil */
  const propose = async (validUntil) => {
    const app = api();
    const { body: saved } = await app.post(body());
    await database.proposals.insert({
      code: 'a-code-of-at-least-twenty',
      leadId: saved.ref,
      plan: 3,
      priceLkr: 12345,
      notes: '',
      validUntil,
      createdAt: new Date(),
    });
    return app.get('/v1/proposals/a-code-of-at-least-twenty');
  };

  it('returns the price, without the name or phone', async () => {
    const res = await propose('2099-01-01');
    expect(res.body).toMatchObject({ priceLkr: 12345, expired: false });
    expect(res.headers['cache-control']).toBe('no-store');
    expect(JSON.stringify(res.body)).not.toMatch(/Test Person|771234567/);
  });

  it('holds back an expired price', async () => {
    expect((await propose('2020-01-01')).body).toMatchObject({ priceLkr: null, expired: true });
  });

  it('answers 404 for an unknown code', async () => {
    expect((await api().get('/v1/proposals/nope')).status).toBe(404);
  });
});
