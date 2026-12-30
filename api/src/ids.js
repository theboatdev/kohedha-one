import { randomBytes, randomInt } from 'node:crypto';

// No 0, O, 1, I or L, so a reference can be read out loud.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export const newRef = () =>
  Array.from({ length: 10 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

/** 24 random characters. */
export const newProposalCode = () => randomBytes(18).toString('base64url');
