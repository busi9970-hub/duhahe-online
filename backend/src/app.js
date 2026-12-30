/**
 * Express application factory.
 *
 * `createApp()` builds a fully wired app WITHOUT binding a port, so tests can
 * use supertest against it directly and never race with a listening socket.
 *
 * Middleware order matters:
 *   1. proxy trust      — required for correct client IPs (rate limiting)
 *   2. security headers — helmet
 *   3. CORS             — short-circuits preflight before any handler runs
 *   4. request id       — so every later log line and error carries it
 *   5. logging          — pino-http
 *   6. body parsing
 *   7. rate limiting
 *   8. routes
 *   9. 404
 *  10. centralised error handler (must be last)
 */
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import pinoHttp from 'pino-http';

import { env, isTest } from './config/env.js';
import { logger } from './config/logger.js';import { requestId } from './middleware/requestId.middleware.js';
import { globalLimiter } from './middleware/rateLimit.middleware.js';
import { notFoundHandler, errorHandler } from './middleware/error.middleware.js';
import apiRoutes from './routes/index.js';
import healthRoutes from './routes/health.routes.js';

export function createApp() {
  const app = express();

  // Behind Vercel / a load balancer, express must trust the first proxy hop so
  // req.ip (used by the rate limiter) is the real client and not the proxy.
  if (env.TRUST_PROXY) {
    app.set('trust proxy', Number(env.TRUST_PROXY) || 1);
  }
  app.disable('x-powered-by');

  app.use(helmet());

  // CORS: explicit allow-list. `credentials: false` because the API
  // authenticates with a bearer header, not cookies — this removes the entire
  // CSRF-by-cookie class of bugs.
  const origins = env.CORS_ORIGIN;
  app.use(
    cors({
      origin(origin, cb) {
        // No Origin header = same-origin, curl, or a server-to-server call.
        if (!origin) return cb(null, true);
        if (origins.includes('*')) return cb(null, true);
        if (origins.includes(origin)) return cb(null, true);
        return cb(null, false); // not an error: request proceeds, CORS blocks it
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id', 'Idempotency-Key'],
      exposedHeaders: ['X-Request-Id', 'RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset'],
      credentials: false,
      maxAge: 600,
    }),
  );

  app.use(requestId);

  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => req.id,
      quietReqLogger: isTest,
      autoLogging: { ignore: (req) => req.url === '/api/v1/health' || req.url === '/health' },
      serializers: {
        req(req) {
          return {
            id: req.id,
            method: req.method,
            url: req.url,
            // Deliberately NOT logging headers: Authorization must never appear.
            remoteAddress: req.remoteAddress,
          };
        },
        res(res) {
          return { statusCode: res.statusCode };
        },
      },
    }),
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));

  // Static JSON docs are served before the limiter so a docs page load never
  // consumes an API client's quota.
  app.get('/', (req, res) => {
    res.json({
      data: {
        name: 'DUHAHE.ONLINE API',
        version: 'v1',
        docs: `${env.API_BASE_PATH}/docs`,
        health: `${env.API_BASE_PATH}/health`,
      },
    });
  });

  app.use(globalLimiter);

  app.use(env.API_BASE_PATH, apiRoutes);

  // Alias the health router at the root so infrastructure probes configured
  // without the version prefix still resolve (/health, /health/ready).
  app.use('/health', healthRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
