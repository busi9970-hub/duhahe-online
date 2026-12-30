/**
 * Environment configuration.
 *
 * Every variable is validated with Zod at boot. A missing or malformed value
 * aborts startup with an explicit list of problems instead of letting the
 * server start in a half-configured state.
 *
 * Secrets are read here and nowhere else; they are never logged and never
 * returned by any endpoint.
 */
import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
// backend/.env lives one level above src/config/
loadDotenv({ path: path.resolve(here, '..', '..', '.env') });

const booleanish = z
  .string()
  .optional()
  .transform((v) => v !== undefined && ['1', 'true', 'yes'].includes(v.toLowerCase()));

const csvOrigins = z
  .string()
  .min(1)
  .transform((v) =>
    v
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  )
  .refine((list) => list.length > 0, { message: 'CORS_ORIGIN must list at least one origin' });

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    HOST: z.string().default('0.0.0.0'),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),

    CORS_ORIGIN: csvOrigins,
    API_BASE_PATH: z.string().startsWith('/').default('/api/v1'),
    TRUST_PROXY: booleanish,

    SUPABASE_URL: z.string().url(),
    SUPABASE_ANON_KEY: z.string().min(20),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(20),

    ACCESS_TOKEN_TTL: z.coerce.number().int().min(300).max(86400).default(3600),

    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(60000),
    RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(300),
    RATE_LIMIT_AUTH_MAX: z.coerce.number().int().min(1).default(10),

    // AfriPay: optional until merchant onboarding is complete. When AFRIPAY_ENV
    // is 'sandbox' or 'production' the credentials become mandatory and the
    // server refuses to start without them (fail closed).
    AFRIPAY_BASE_URL: z.string().url().optional().or(z.literal('').transform(() => undefined)),
    AFRIPAY_MERCHANT_ID: z.string().optional().or(z.literal('').transform(() => undefined)),
    AFRIPAY_API_KEY: z.string().optional().or(z.literal('').transform(() => undefined)),
    AFRIPAY_WEBHOOK_SECRET: z.string().optional().or(z.literal('').transform(() => undefined)),
    AFRIPAY_ENV: z.enum(['disabled', 'sandbox', 'production']).default('disabled'),

    MAX_UPLOAD_BYTES: z.coerce.number().int().min(1024).max(52428800).default(5242880),

    SITE_URL: z.string().url().default('http://localhost:4000'),
    FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  })
  .superRefine((env, ctx) => {
    if (env.AFRIPAY_ENV === 'disabled') return;

    for (const key of ['AFRIPAY_BASE_URL', 'AFRIPAY_MERCHANT_ID', 'AFRIPAY_API_KEY', 'AFRIPAY_WEBHOOK_SECRET']) {
      if (!env[key]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [key],
          message: `${key} is required when AFRIPAY_ENV=${env.AFRIPAY_ENV}`,
        });
      }
    }
  });

function parseEnv(source = process.env) {
  const result = schema.safeParse(source);
  if (!result.success) {
    const lines = result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
    const err = new Error(
      `Invalid environment configuration:\n${lines.join('\n')}\n\nSee backend/.env.example`,
    );
    err.code = 'ENV_VALIDATION';
    throw err;
  }
  return result.data;
}

export const env = parseEnv();

export const isProd = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';

/**
 * True only when AfriPay credentials are present and enabled. Payment
 * initiation must refuse to run when this is false — never silently succeed.
 */
export const paymentsEnabled = env.AFRIPAY_ENV !== 'disabled';

/** Keys that must never appear in a log line or an API response. */
export const SECRET_KEYS = [
  'SUPABASE_SERVICE_ROLE_KEY',
  'SUPABASE_ANON_KEY',
  'AFRIPAY_API_KEY',
  'AFRIPAY_WEBHOOK_SECRET',
];
