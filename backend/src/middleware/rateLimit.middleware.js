/**
 * Rate limiting.
 *
 * Two tiers:
 *   - globalLimiter : protects the whole API from brute-force / scraping
 *   - authLimiter   : stricter bucket for login, register and password reset,
 *                     keyed by client IP (never by a user-supplied email)
 *
 * Uses express-rate-limit's default in-memory store. For multi-instance
 * production deployments swap in a Redis/Supabase store — noted in
 * docs/DEPLOYMENT.md.
 */
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { ApiError } from '../utils/apiError.js';

function handler(req, res) {
  const requestId = req.id;
  res.status(429).json({
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again later.',
    },
    requestId,
  });
}

export const globalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true, // RateLimit-* draft headers
  legacyHeaders: false,
  handler,
});

export const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_AUTH_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  handler,
});

export function limit(max, windowMs = env.RATE_LIMIT_WINDOW_MS) {
  return rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, handler });
}

export function tooMany() {
  return ApiError.tooMany();
}

export default globalLimiter;
