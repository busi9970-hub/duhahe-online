/**
 * Process entry point.
 *
 * Responsibilities that must NOT live in app.js:
 *   - bind the socket
 *   - graceful shutdown (drain in-flight requests before exit)
 *   - convert uncaught exceptions into a logged, non-hanging exit
 *
 * Never logs environment secrets: only the presence/absence of each is logged.
 */
import { createApp } from './src/app.js';
import { env, isProd, paymentsEnabled, SECRET_KEYS } from './src/config/env.js';
import { logger } from './src/config/logger.js';
import { unhandledExceptionLogger } from './src/middleware/error.middleware.js';

unhandledExceptionLogger();

const app = createApp();
const server = app.listen(env.PORT, env.HOST, () => {
  const configured = SECRET_KEYS.filter((k) => Boolean(process.env[k])).length;
  logger.info(
    {
      port: env.PORT,
      host: env.HOST,
      nodeEnv: env.NODE_ENV,
      apiBase: env.API_BASE_PATH,
      secretsConfigured: `${configured}/${SECRET_KEYS.length}`,
      paymentsEnabled,
      trustProxy: Boolean(env.TRUST_PROXY),
    },
    'DUHAHE.ONLINE API listening',
  );
  if (!isProd) {
    logger.warn('running outside production mode — do not expose this port publicly');
  }
});

// ---------------------------------------------------------------------------
// Graceful shutdown: stop accepting connections, let in-flight requests finish,
// then exit. A hard timeout guarantees the process never hangs forever.
// ---------------------------------------------------------------------------
const SHUTDOWN_TIMEOUT_MS = 10_000;
let shuttingDown = false;

function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info({ signal }, 'shutting down');

  const timer = setTimeout(() => {
    logger.error('graceful shutdown timed out, forcing exit');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);
  timer.unref();

  server.close((err) => {
    clearTimeout(timer);
    if (err) {
      logger.error({ err }, 'error during server close');
      process.exit(1);
    }
    logger.info('server closed cleanly');
    process.exit(0);
  });

  // Node < 18.2 keeps idle keep-alive sockets open; destroy them so close()
  // actually returns.
  server.closeIdleConnections?.();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

export default server;
