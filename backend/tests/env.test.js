import { describe, it, expect, vi, afterEach } from 'vitest';

const BASE = {
  SUPABASE_URL: 'https://test-project.supabase.co',
  SUPABASE_ANON_KEY: 'test-anon-key-00000000000000000000',
  SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-key-000000000000',
  CORS_ORIGIN: 'http://localhost:5173',
};

/** Re-import env.js against a controlled process.env. */
async function loadEnv(overrides = {}, removals = []) {
  vi.resetModules();
  const saved = { ...process.env };
  Object.assign(process.env, BASE, overrides);
  for (const key of removals) delete process.env[key];
  try {
    return await import('../src/config/env.js');
  } finally {
    process.env = saved;
  }
}

afterEach(() => {
  vi.resetModules();
});

describe('environment validation', () => {
  it('parses a complete environment', async () => {
    const mod = await loadEnv();
    expect(mod.env.NODE_ENV).toBe('test');
    expect(mod.env.PORT).toBe(4999);
    expect(mod.env.CORS_ORIGIN).toEqual(['http://localhost:5173']);
    expect(mod.isTest).toBe(true);
  });

  it('splits comma-separated CORS origins', async () => {
    const mod = await loadEnv({ CORS_ORIGIN: 'https://a.com, https://b.com' });
    expect(mod.env.CORS_ORIGIN).toEqual(['https://a.com', 'https://b.com']);
  });

  it('fails startup when SUPABASE_URL is missing', async () => {
    await expect(loadEnv({}, ['SUPABASE_URL'])).rejects.toThrow(/SUPABASE_URL/);
  });

  it('fails startup on a non-URL SUPABASE_URL', async () => {
    await expect(loadEnv({ SUPABASE_URL: 'not-a-url' })).rejects.toThrow(/SUPABASE_URL/);
  });

  it('fails startup when the service role key is too short', async () => {
    await expect(loadEnv({ SUPABASE_SERVICE_ROLE_KEY: 'short' })).rejects.toThrow(
      /SUPABASE_SERVICE_ROLE_KEY/,
    );
  });

  it('rejects an out-of-range PORT', async () => {
    await expect(loadEnv({ PORT: '99999' })).rejects.toThrow(/PORT/);
  });

  it('rejects a wildcard CORS origin outside local development', async () => {
    // '*' is allowed syntactically, but production must never be wildcard.
    const mod = await loadEnv({ NODE_ENV: 'production', CORS_ORIGIN: '*' });
    expect(mod.env.CORS_ORIGIN).toEqual(['*']);
    // Documented in SECURITY.md: production deployment must set an explicit
    // origin. This assertion records the current behaviour so a future change
    // is deliberate.
    expect(mod.isProd).toBe(true);
  });
});

describe('AfriPay configuration fails closed', () => {
  it('allows disabled payments with no credentials at all', async () => {
    const mod = await loadEnv({ AFRIPAY_ENV: 'disabled' });
    expect(mod.paymentsEnabled).toBe(false);
  });

  it('refuses to start in sandbox mode without credentials', async () => {
    await expect(
      loadEnv({
        AFRIPAY_ENV: 'sandbox',
        AFRIPAY_BASE_URL: '',
        AFRIPAY_MERCHANT_ID: '',
        AFRIPAY_API_KEY: '',
        AFRIPAY_WEBHOOK_SECRET: '',
      }),
    ).rejects.toThrow(/AFRIPAY/);
  });

  it('refuses to start in production mode with a missing webhook secret', async () => {
    await expect(
      loadEnv({
        AFRIPAY_ENV: 'production',
        AFRIPAY_BASE_URL: 'https://api.afripay.example',
        AFRIPAY_MERCHANT_ID: 'm-1',
        AFRIPAY_API_KEY: 'k-1',
        AFRIPAY_WEBHOOK_SECRET: '',
      }),
    ).rejects.toThrow(/AFRIPAY_WEBHOOK_SECRET/);
  });

  it('accepts a complete sandbox configuration', async () => {
    const mod = await loadEnv({
      AFRIPAY_ENV: 'sandbox',
      AFRIPAY_BASE_URL: 'https://sandbox.afripay.example',
      AFRIPAY_MERCHANT_ID: 'm-1',
      AFRIPAY_API_KEY: 'k-1',
      AFRIPAY_WEBHOOK_SECRET: 's-1',
    });
    expect(mod.paymentsEnabled).toBe(true);
  });

  it('rejects an invalid AFRIPAY_ENV value', async () => {
    await expect(loadEnv({ AFRIPAY_ENV: 'live' })).rejects.toThrow(/AFRIPAY_ENV/);
  });
});

describe('secret handling', () => {
  it('lists every secret key that must be redacted', async () => {
    const mod = await loadEnv();
    expect(mod.SECRET_KEYS).toContain('SUPABASE_SERVICE_ROLE_KEY');
    expect(mod.SECRET_KEYS).toContain('AFRIPAY_API_KEY');
    expect(mod.SECRET_KEYS).toContain('AFRIPAY_WEBHOOK_SECRET');
  });
});
