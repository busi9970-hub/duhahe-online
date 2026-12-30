/**
 * Centralised error handling.
 *
 * Guarantees:
 *   - Every response uses the documented error envelope.
 *   - Stack traces, SQL, and provider payloads are NEVER sent to a client.
 *   - 5xx responses are logged with the request id; 4xx are logged at warn.
 *   - An unhandled error still returns a valid JSON body (no HTML, no stack).
 */
import { ApiError } from '../utils/apiError.js';
import { fail } from '../utils/respond.js';
import { logger } from '../config/logger.js';
import { isProd, isTest } from '../config/env.js';
import { ZodError } from 'zod';

/** Map a known thrown value onto an ApiError. */
function normalise(err) {
  if (err instanceof ApiError) return err;

  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({
      path: i.path.join('.') || '(root)',
      message: i.message,
    }));
    return ApiError.validation(details);
  }

  // express.json() body parse failures
  if (err?.type === 'entity.parse.failed') {
    return ApiError.badRequest('Malformed JSON body');
  }
  if (err?.type === 'entity.too.large') {
    return ApiError.badRequest('Request body too large');
  }

  // Supabase / PostgREST errors. Map only well-known states; never forward the
  // raw database message (it can contain schema or constraint details).
  if (err && typeof err.code === 'string') {
    switch (err.code) {
      case 'PGRST301': // JWT expired
        return ApiError.unauthorized('Invalid or expired token');
      case 'PGRST116': // no rows matched
        return ApiError.notFound();
      case '23505': // unique_violation
        return ApiError.conflict('That value is already taken');
      case '23503': // foreign_key_violation
        return ApiError.badRequest('Referenced record does not exist');
      case '23514': // check_violation
      case '23502': // not_null_violation
        return ApiError.badRequest('Data violates a database constraint');
      case '42501': // insufficient_privilege (our guard triggers)
        return ApiError.forbidden('You do not have access to perform this action');
      case '53100': // insufficient_resource (stock functions)
        return ApiError.conflict('Insufficient stock available');
      case 'P0001': // raise_exception from our SECURITY DEFINER functions
        return mapRaisedError(err);
    }
  }

  // Postgres raised exception text -> safe client message
  if (err?.message && typeof err.message === 'string') {
    if (err.message.startsWith('insufficient_stock')) {
      return ApiError.conflict('Insufficient stock available');
    }
    if (err.message.includes('invalid_or_expired_coupon')) {
      return ApiError.badRequest('Coupon is invalid or has expired');
    }
    if (err.message.includes('forbidden')) {
      return ApiError.forbidden('You do not have access to perform this action');
    }
  }

  return null; // unknown -> 500
}

function mapRaisedError(err) {
  if (err.message?.startsWith('insufficient_stock')) {
    return ApiError.conflict('Insufficient stock available');
  }
  if (err.message?.includes('forbidden')) {
    return ApiError.forbidden('You do not have access to perform this action');
  }
  if (err.message?.includes('invalid_or_expired_coupon')) {
    return ApiError.badRequest('Coupon is invalid or has expired');
  }
  return ApiError.internal();
}

/** 404 for any path that reached the router without matching a route. */
export function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.path} not found`));
}

// eslint-disable-next-line no-unused-vars -- Express identifies handlers by arity
export function errorHandler(err, req, res, next) {
  const apiError = normalise(err) || ApiError.internal();
  const status = apiError.statusCode;

  const logPayload = {
    requestId: req.id,
    method: req.method,
    path: req.path,
    status,
    code: apiError.code,
  };

  if (status >= 500) {
    // Full detail server-side only. `err` is pino-redacted by configuration.
    logger.error({ ...logPayload, err }, 'request failed');
  } else {
    logger.warn(logPayload, 'request rejected');
  }

  const message =
    status >= 500 && isProd ? 'Something went wrong' : apiError.message;

  return fail(res, status, apiError.code, message, apiError.details, req.id);
}

/** Last-resort handler for exceptions thrown outside the middleware chain. */
export function unhandledExceptionLogger() {
  process.on('uncaughtException', (err) => {
    logger.fatal({ err }, 'uncaught exception');
    process.exit(1);
  });
  process.on('unhandledRejection', (reason) => {
    logger.fatal({ err: reason }, 'unhandled rejection');
    process.exit(1);
  });
}

export { isTest };
export default errorHandler;
