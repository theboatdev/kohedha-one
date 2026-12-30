import { describe, expect, it } from 'vitest';
import { formatDate, isRealDate, todayInColombo } from '../date.js';
import { toE164 } from '../phone.js';
import { leadInputSchema } from '../schemas.js';
import { requestMessage, whatsappUrl } from '../whatsapp.js';

describe('toE164', () => {
  it.each([
    ['077 123 4567', '+94771234567'],
    ['771234567', '+94771234567'],
    ['+94 77-123-4567', '+94771234567'],
    ['+94 (0)77 123 4567', '+94771234567'],
    ['0094771234567', '+94771234567'],
    ['94771234567', '+94771234567'],
    ['+44 7911 123456', '+447911123456'],
  ])('reads %s', (input, out) => expect(toE164(input)).toBe(out));

  it.each(['', '12345', 'call me', '+94 77 123', '07712345678'])('refuses %j', (input) => {
    expect(toE164(input)).toBeNull();
  });
});

describe('dates', () => {
  it('uses the day in Sri Lanka, not UTC', () => {
    expect(todayInColombo(new Date('2026-12-31T19:00:00Z'))).toBe('2027-01-01');
  });
  it('writes dates like Fri 1 Jan', () => expect(formatDate('2027-01-01')).toBe('Fri 1 Jan'));
  it('refuses dates that do not exist', () => expect(isRealDate('2027-02-30')).toBe(false));
});

describe('leadInputSchema', () => {
  const good = {
    clientRequestId: '3f0c7c3e-9d4b-4d8e-9a3b-1c2d3e4f5a6b',
    event: {
      kind: 'Party',
      area: 'Negombo',
      date: '2099-01-01',
      size: 'Under 500',
      gates: '1',
      seller: 'My team',
      presales: 'No, only at the gate',
    },
    contact: { name: ' Test ', phone: '0771234567' },
  };

  it('tidies the name and number', () => {
    expect(leadInputSchema.parse(good).contact).toEqual({ name: 'Test', phone: '+94771234567' });
  });
  it('refuses a past date', () => {
    const past = { ...good, event: { ...good.event, date: '2020-01-01' } };
    expect(leadInputSchema.safeParse(past).success).toBe(false);
  });
  it('refuses extra fields and a filled honeypot', () => {
    expect(leadInputSchema.safeParse({ ...good, plan: 3 }).success).toBe(false);
    expect(leadInputSchema.safeParse({ ...good, companyUrl: 'x' }).success).toBe(false);
  });
});

describe('WhatsApp', () => {
  it('sends the reference and event', () => {
    const text = requestMessage({ kind: 'Party', date: '2027-01-01' }, { ref: 'ABC', plan: 2 });
    expect(text).toContain('Reference: ABC');
    expect(text).toContain('Date: Fri 1 Jan');
    expect(text).toContain('Plan: 2');
  });
  it('has no link without a number', () => {
    expect(whatsappUrl('', 'hi')).toBeNull();
    expect(whatsappUrl('+94 77 000 0000', 'a b')).toBe('https://wa.me/94770000000?text=a%20b');
  });
});
