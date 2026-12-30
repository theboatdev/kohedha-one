import { z } from 'zod';
import { isRealDate, todayInColombo } from './date.js';
import { AREAS, GATES, KINDS, PRESALES, SELLERS, SIZES } from './options.js';
import { toE164 } from './phone.js';

export const eventSchema = z.strictObject({
  kind: z.enum(KINDS),
  area: z.enum(AREAS),
  date: z
    .string()
    .refine(isRealDate, 'Pick a date.')
    .refine((value) => value >= todayInColombo(), 'That date has passed.'),
  size: z.enum(SIZES),
  gates: z.enum(GATES),
  seller: z.enum(SELLERS),
  presales: z.enum(PRESALES),
});

export const contactSchema = z.strictObject({
  name: z.string().trim().min(1, 'Add your name.').max(80, 'That name is too long.'),
  phone: z.string().max(30).transform((value, ctx) => {
    const phone = toE164(value);
    if (phone) return phone;
    ctx.addIssue({ code: 'custom', message: 'Check your WhatsApp number.' });
    return z.NEVER;
  }),
});

const tag = z.string().max(100).optional();

export const sourceSchema = z.strictObject({
  utmSource: tag,
  utmMedium: tag,
  utmCampaign: tag,
  landingPath: z.string().max(200).optional(),
});

export const leadInputSchema = z.strictObject({
  clientRequestId: z.uuid(),
  event: eventSchema,
  contact: contactSchema,
  source: sourceSchema.default({}),
  // The hidden field people never see. Anything in it means a bot.
  companyUrl: z.literal('').default(''),
});
