import { describe, expect, it } from 'vitest';
import { readEnv } from '../src/env.js';

const good = {
  PORT: '4000',
  MONGODB_URI: 'mongodb://127.0.0.1:27017',
  MONGODB_DB: 'kohedha_one_web',
  API_KEY: 'a'.repeat(32),
  SITE_URL: 'https://one.kohedha.lk',
  LEAD_ALERT_WEBHOOK_URL: '',
};

describe('readEnv', () => {
  it('accepts a complete set', () => {
    expect(readEnv(good).PORT).toBe(4000);
  });

  it.each(Object.keys(good))('stops when %s is missing', (name) => {
    expect(() => readEnv({ ...good, [name]: undefined })).toThrow(name);
  });

  it.each(['raveable_platform', 'tenant_abc'])('refuses the database %s', (name) => {
    expect(() => readEnv({ ...good, MONGODB_DB: name })).toThrow('MONGODB_DB');
  });

  it('needs the alert address in production', () => {
    expect(() => readEnv({ ...good, NODE_ENV: 'production' })).toThrow('LEAD_ALERT_WEBHOOK_URL');
  });
});
