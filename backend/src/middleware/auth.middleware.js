/**
 * Authentication and role-based authorization.
 *
 * Security rules enforced here:
 *   1. The JWT is verified SERVER-SIDE against Supabase Auth on every request.
 *      A token the client minted itself, or a token with a tampered payload,
 *      is rejected.
 *   2. Roles are read from the `user_roles` table through the service-role
 *      client. Nothing from the request body, query string, headers or JWT
 *      custom claims is ever treated as an authorization decision.
 *   3. `requireRole` fails CLOSED: an unknown or empty role list denies access.
 *
 * Roles are cached per request only (never across requests), so a revoked
 * admin loses access immediately.
 */
import { ApiError } from '../utils/apiError.js';
import { publicClient, serviceClient } from '../config/supabase.js';

const VALID_ROLES = new Set(['CUSTOMER', 'SELLER', 'ADMIN']);

/** Pull `Bearer <token>` out of the Authorization header. */
function extractToken(req) {
  const header = req.get('authorization');
  if (!header) return null;
  const [scheme, value] = header.split(' ');
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !value) return null;
  const token = value.trim();
  return token.length > 0 ? token : null;
}

/**
 * Loads the caller's roles from the database (single query).
 * Returns [] when the user has no rows — treated as CUSTOMER-less/denied.
 */
async function loadRoles(userId) {
  const { data, error } = await serviceClient
    .from('user_roles')
    .select('role')
    .eq('user_id', userId);

  if (error) {
    throw ApiError.serviceUnavailable('Unable to verify permissions');
  }
  return (data || []).map((r) => r.role);
}

/**
 * Optional authentication: populates req.auth when a valid token is present,
 * otherwise leaves it undefined. Never rejects.
 */
export async function optionalAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) return next();

    const { data, error } = await publicClient.auth.getUser(token);
    if (error || !data?.user) return next();

    const userId = data.user.id;
    const roles = await loadRoles(userId);

    req.auth = {
      userId,
      email: data.user.email,
      roles,
      isAdmin: roles.includes('ADMIN'),
      isSeller: roles.includes('SELLER'),
      emailConfirmed: Boolean(data.user.email_confirmed_at),
      token,
    };
    return next();
  } catch (err) {
    // Optional auth must never turn a bad token into a 500: swallow and treat
    // the request as anonymous. Real infrastructure failures still propagate.
    if (err instanceof ApiError) return next(err);
    return next();
  }
}

/**
 * Required authentication.
 * 401 when the token is missing, malformed, expired or unknown to Supabase.
 */
export async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return next(ApiError.unauthorized('Missing bearer token'));
    }

    const { data, error } = await publicClient.auth.getUser(token);
    if (error || !data?.user) {
      // Deliberately identical message for "no such user" and "bad signature"
      // so the endpoint cannot be used as an account oracle.
      return next(ApiError.unauthorized('Invalid or expired token'));
    }

    const userId = data.user.id;
    const roles = await loadRoles(userId);

    req.auth = {
      userId,
      email: data.user.email,
      roles,
      isAdmin: roles.includes('ADMIN'),
      isSeller: roles.includes('SELLER'),
      emailConfirmed: Boolean(data.user.email_confirmed_at),
      token,
    };
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Role gate. Must be mounted AFTER requireAuth.
 *
 *   router.post('/products', requireAuth, requireRole('SELLER'), handler)
 *
 * @param {...string} roles Allowed roles. Fails closed on an empty list or on
 *                          any role name outside CUSTOMER/SELLER/ADMIN.
 */
export function requireRole(...roles) {
  const allowed = roles.flat().filter(Boolean);

  if (allowed.length === 0) {
    // Misconfiguration: deny everything rather than allow everything.
    return (req, res, next) =>
      next(ApiError.forbidden('Authorization is not configured for this route'));
  }

  for (const role of allowed) {
    if (!VALID_ROLES.has(role)) {
      return (req, res, next) =>
        next(ApiError.forbidden('Authorization is not configured for this route'));
    }
  }

  return (req, res, next) => {
    if (!req.auth) {
      return next(ApiError.unauthorized('Missing bearer token'));
    }
    const granted = new Set(req.auth.roles);
    if (!allowed.some((r) => granted.has(r))) {
      return next(ApiError.forbidden('Insufficient permissions'));
    }
    return next();
  };
}

/** Convenience: require an administrator. */
export const requireAdmin = requireRole('ADMIN');

/** Convenience: require an approved seller (role only; approval is checked
 *  against the sellers table by the controller). */
export const requireSeller = requireRole('SELLER');

/** Convenience: any authenticated user. */
export const requireCustomer = requireAuth;

export default { requireAuth, optionalAuth, requireRole, requireAdmin, requireSeller };
