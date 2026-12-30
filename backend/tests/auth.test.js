import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';

/**
 * Supabase is mocked so no test can reach a real project.
 * `state.user`  = what Supabase Auth says about the presented token
 * `state.roles` = what the user_roles table returns (the real source of truth)
 */
const state = vi.hoisted(() => ({
  user: null,
  roles: [],
  error: null,
}));

vi.mock('../src/config/supabase.js', () => ({
  publicClient: {
    auth: {
      getUser: async () => {
        if (state.error || !state.user) {
          return { data: { user: null }, error: state.error || { message: 'invalid JWT' } };
        }
        return { data: { user: state.user }, error: null };
      },
    },
    from: () => ({ select: () => Promise.resolve({ data: [], error: null }) }),
  },
  serviceClient: {
    from: () => ({
      select: () => ({
        eq: async () => ({ data: state.roles.map((role) => ({ role })), error: null }),
      }),
    }),
  },
}));

const { requireAuth, optionalAuth, requireRole, requireAdmin } = await import(
  '../src/middleware/auth.middleware.js'
);
const { requestId } = await import('../src/middleware/requestId.middleware.js');
const { errorHandler } = await import('../src/middleware/error.middleware.js');

function buildApp() {
  const app = express();
  // Mirror the real pipeline: request id first, error handler last, so the
  // tests assert the same envelope production returns.
  app.use(requestId);

  app.get('/open', (req, res) => res.json({ auth: req.auth ?? null }));

  app.get('/me', requireAuth, (req, res) =>
    res.json({ userId: req.auth.userId, roles: req.auth.roles }),
  );

  app.get('/admin', requireAuth, requireAdmin, (req, res) => res.json({ ok: true }));

  app.get('/seller-or-admin', requireAuth, requireRole('SELLER', 'ADMIN'), (req, res) =>
    res.json({ ok: true }),
  );

  app.get('/optional', optionalAuth, (req, res) =>
    res.json({ anonymous: !req.auth, roles: req.auth?.roles ?? null }),
  );

  // Misconfigured route: no roles supplied -> must deny, not allow.
  app.get('/misconfigured', requireAuth, requireRole(), (req, res) => res.json({ ok: true }));

  // Misconfigured route: unknown role name -> must deny.
  app.get('/unknown-role', requireAuth, requireRole('SUPERUSER'), (req, res) =>
    res.json({ ok: true }),
  );

  app.use(errorHandler);
  return app;
}

const app = buildApp();

const USER = {
  id: '11111111-1111-1111-1111-111111111111',
  email: 'customer@example.com',
  email_confirmed_at: '2026-01-01T00:00:00.000Z',
  app_metadata: { role: 'ADMIN' }, // attacker-controlled claim: must be ignored
  user_metadata: { role: 'ADMIN' }, // must be ignored
};

beforeEach(() => {
  state.user = null;
  state.roles = [];
  state.error = null;
});

describe('requireAuth', () => {
  it('rejects a request with no Authorization header (401)', async () => {
    const res = await request(app).get('/me');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects a malformed Authorization header (401)', async () => {
    const res = await request(app).get('/me').set('Authorization', 'Basic dXNlcjpwYXNz');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects an empty bearer token (401)', async () => {
    const res = await request(app).get('/me').set('Authorization', 'Bearer    ');
    expect(res.status).toBe(401);
  });

  it('rejects a token Supabase does not recognise (401)', async () => {
    state.error = { message: 'invalid JWT' };
    const res = await request(app).get('/me').set('Authorization', 'Bearer forged.token.here');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns the caller identity for a valid token', async () => {
    state.user = USER;
    state.roles = ['CUSTOMER'];
    const res = await request(app).get('/me').set('Authorization', 'Bearer good-token');
    expect(res.status).toBe(200);
    expect(res.body.userId).toBe(USER.id);
    expect(res.body.roles).toEqual(['CUSTOMER']);
  });

  it('uses the same message for "unknown user" and "bad signature"', async () => {
    // Case A: token presented, rejected by Supabase Auth (bad signature/jwt).
    state.error = { message: 'invalid JWT' };
    const a = await request(app).get('/me').set('Authorization', 'Bearer aaa.bbb.ccc');

    // Case B: syntactically fine token for a user that does not exist.
    state.error = null;
    state.user = null;
    const b = await request(app).get('/me').set('Authorization', 'Bearer ccc.ddd.eee');

    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(a.body.error.message).toBe(b.body.error.message);
    expect(a.body.error.message).toBe('Invalid or expired token');
  });

  it('does not let a missing token be confused with an invalid one', async () => {
    state.error = { message: 'invalid JWT' };
    const invalid = await request(app).get('/me').set('Authorization', 'Bearer x.y.z');
    const missing = await request(app).get('/me');

    expect(invalid.status).toBe(401);
    expect(missing.status).toBe(401);
    expect(invalid.body.error.code).toBe(missing.body.error.code);
    // Different reason, same status: neither confirms whether an account exists.
    expect(invalid.body.error.message).not.toBe(missing.body.error.message);
  });
});

describe('role-based authorization', () => {
  it('allows an administrator', async () => {
    state.user = USER;
    state.roles = ['ADMIN'];
    const res = await request(app).get('/admin').set('Authorization', 'Bearer t');
    expect(res.status).toBe(200);
  });

  it('denies a customer trying an admin route (403)', async () => {
    state.user = USER;
    state.roles = ['CUSTOMER'];
    const res = await request(app).get('/admin').set('Authorization', 'Bearer t');
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('denies an anonymous caller on a role-gated route (401, not 403)', async () => {
    const res = await request(app).get('/admin');
    expect(res.status).toBe(401);
  });

  it('accepts either of several allowed roles', async () => {
    state.user = USER;
    state.roles = ['SELLER'];
    const res = await request(app).get('/seller-or-admin').set('Authorization', 'Bearer t');
    expect(res.status).toBe(200);
  });

  it('reads roles from the database, NEVER from token claims', async () => {
    // The token claims say ADMIN; the database says CUSTOMER.
    state.user = { ...USER, app_metadata: { role: 'ADMIN' } };
    state.roles = ['CUSTOMER'];
    const res = await request(app).get('/admin').set('Authorization', 'Bearer t');
    expect(res.status).toBe(403);
  });

  it('fails closed when a route declares no roles', async () => {
    state.user = USER;
    state.roles = ['ADMIN'];
    const res = await request(app).get('/misconfigured').set('Authorization', 'Bearer t');
    expect(res.status).toBe(403);
  });

  it('fails closed on an unknown role name', async () => {
    state.user = USER;
    state.roles = ['ADMIN'];
    const res = await request(app).get('/unknown-role').set('Authorization', 'Bearer t');
    expect(res.status).toBe(403);
  });

  it('denies when the user_roles table has no rows', async () => {
    state.user = USER;
    state.roles = [];
    const res = await request(app).get('/admin').set('Authorization', 'Bearer t');
    expect(res.status).toBe(403);
  });
});

describe('optionalAuth', () => {
  it('passes through when no token is supplied', async () => {
    const res = await request(app).get('/optional');
    expect(res.status).toBe(200);
    expect(res.body.anonymous).toBe(true);
  });

  it('populates auth when a valid token is supplied', async () => {
    state.user = USER;
    state.roles = ['CUSTOMER'];
    const res = await request(app).get('/optional').set('Authorization', 'Bearer t');
    expect(res.status).toBe(200);
    expect(res.body.anonymous).toBe(false);
    expect(res.body.roles).toEqual(['CUSTOMER']);
  });

  it('treats an invalid token as anonymous rather than erroring', async () => {
    state.error = { message: 'invalid JWT' };
    const res = await request(app).get('/optional').set('Authorization', 'Bearer junk');
    expect(res.status).toBe(200);
    expect(res.body.anonymous).toBe(true);
  });
});
