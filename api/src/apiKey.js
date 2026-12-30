import { createHash, timingSafeEqual } from 'node:crypto';
import { sendError } from './errors.js';

/** @param {string} value */
const digest = (value) => createHash('sha256').update(value).digest();

/**
 * @param {string} apiKey
 * @returns {import('express').RequestHandler}
 */
export function requireApiKey(apiKey) {
  const expected = digest(apiKey);
  return (req, res, next) => {
    if (!timingSafeEqual(digest(req.get('x-api-key') ?? ''), expected)) {
      sendError(res, 401, 'unauthorized', 'Missing or wrong API key.');
      return;
    }
    next();
  };
}
