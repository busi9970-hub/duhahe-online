/**
 * Structured logging (pino).
 *
 * Redaction is configured so passwords, tokens, cookies and payment secrets can
 * never reach a log file, even if a caller passes them by accident.
 */
import pino from 'pino';
import { env, isTest } from './env.js';

const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.headers["x-api-key"]',
  'req.body.password',
  'req.body.passwordConfirm',
  'req.body.token',
  'req.body.apiKey',
  'res.headers["set-cookie"]',
  'password',
  'passwordConfirm',
  'token',
  'accessToken',
  'refreshToken',
  'apiKey',
  'serviceRoleKey',
  'supabaseServiceRoleKey',
  'afripayApiKey',
  'afripayWebhookSecret',
  'webhookSecret',
  'secret',
  'authorization',
  '*.password',
  '*.token',
  '*.apiKey',
  '*.secret',
];

export const logger = pino({
  level: isTest ? 'silent' : env.LOG_LEVEL,
  redact: { paths: REDACT_PATHS, censor: '[REDACTED]' },
  base: { service: 'duhahe-online-api', env: env.NODE_ENV },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: label }),
  },
});

export default logger;
