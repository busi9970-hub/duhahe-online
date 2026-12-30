/**
 * Health check controller.
 *
 * `/health`  -> liveness only (no dependencies), safe for uptime monitors
 * `/health/ready` -> readiness: verifies the database actually answers
 *
 * Neither endpoint reveals configuration, keys, versions of dependencies or
 * internal hostnames.
 */
import { publicClient } from '../config/supabase.js';
import { paymentsEnabled, env } from '../config/env.js';

const startedAt = Date.now();

/** @param {import('express').Request} req @param {import('express').Response} res */
export function liveness(req, res) {
  res.status(200).json({
    data: {
      status: 'ok',
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
      timestamp: new Date().toISOString(),
    },
  });
}

/** Race a promise against a deadline so readiness never hangs on a dead DB. */
function withTimeout(promise, ms) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('health check timed out')), ms);
      timer.unref?.();
    }),
  ]).finally(() => clearTimeout(timer));
}

/** @param {import('express').Request} req @param {import('express').Response} res */
export async function readiness(req, res) {
  const checks = {};
  let healthy = true;

  // Cheap head query: proves auth + connectivity, reads no rows.
  try {
    await withTimeout(
      publicClient.from('categories').select('id', { count: 'exact', head: true }),
      2000,
    );
    checks.database = 'ok';
  } catch {
    checks.database = 'error';
    healthy = false;
  }

  checks.payments = paymentsEnabled ? 'configured' : 'disabled';

  res.status(healthy ? 200 : 503).json({
    data: {
      status: healthy ? 'ok' : 'degraded',
      checks,
      // Public, non-sensitive facts only.
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    },
  });
}

export default { liveness, readiness };
