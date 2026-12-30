import { z } from 'zod';

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535),
    MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//, 'must be a MongoDB connection string'),
    // Guards against ever pointing this at a Raveable database.
    MONGODB_DB: z
      .string()
      .regex(/^kohedha_one_web(_[a-z0-9]+)?$/, 'must be kohedha_one_web'),
    API_KEY: z.string().min(32, 'must be at least 32 characters'),
    SITE_URL: z.url(),
    // Where alerts go is not decided yet, so it may be empty outside production.
    LEAD_ALERT_WEBHOOK_URL: z.union([z.url(), z.literal('')]),
  })
  .refine((env) => env.NODE_ENV !== 'production' || env.LEAD_ALERT_WEBHOOK_URL !== '', {
    path: ['LEAD_ALERT_WEBHOOK_URL'],
    message: 'is required in production',
  });

/** @param {Record<string, string | undefined>} source */
export function readEnv(source) {
  const result = schema.safeParse(source);
  if (!result.success) {
    // Names and reasons only, never the values.
    const problems = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
    throw new Error(`Check api/.env\n  ${problems.join('\n  ')}`);
  }
  return result.data;
}
