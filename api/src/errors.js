/**
 * Every error leaves the API in this shape.
 * @param {import('express').Response} res
 * @param {number} status
 * @param {string} code
 * @param {string} message
 */
export function sendError(res, status, code, message) {
  const requestId = String(res.req.id);
  res.status(status).json({ error: { code, message, requestId } });
}
