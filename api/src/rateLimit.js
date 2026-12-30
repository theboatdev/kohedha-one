import { sendError } from './errors.js';

/**
 * Counts requests per visitor, in memory. The visitor's address comes from the
 * website server, is trusted because the API key was already checked, and is never stored.
 * @param {{ max: number, windowMs: number }} options
 * @returns {import('express').RequestHandler}
 */
export function rateLimit({ max, windowMs }) {
  /** @type {Map<string, { count: number, resetAt: number }>} */
  const visitors = new Map();

  return (req, res, next) => {
    const ip = req.get('x-visitor-ip');
    if (!ip) return next();

    const now = Date.now();
    if (visitors.size > 10_000) {
      for (const [key, value] of visitors) if (value.resetAt <= now) visitors.delete(key);
    }
    let entry = visitors.get(ip);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      visitors.set(ip, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      sendError(res, 429, 'too_many_requests', 'Too many requests. Try again in a few minutes.');
      return;
    }
    next();
  };
}
