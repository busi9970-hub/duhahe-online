/**
 * Supabase clients.
 *
 * Two clients with deliberately different power:
 *   - publicClient  : anon key, subject to RLS. Used to verify caller JWTs.
 *   - serviceClient : service role key, bypasses RLS. Backend-only.
 *
 * The service client is exported from this module and must never be imported
 * by anything that can run in a browser, nor logged, nor serialised into an
 * API response.
 */
import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY || !env.SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('Supabase configuration is incomplete');
}

/** Read-only, RLS-scoped client for the anon role. */
export const publicClient = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

/**
 * Privileged client. RLS bypasses, used exclusively inside services.
 * Guard against accidental exposure.
 */
export const serviceClient = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

// Make accidental logging obvious rather than silently leaking the key.
for (const client of [publicClient, serviceClient]) {
  Object.defineProperty(client, 'toJSON', {
    value: () => ({ redacted: true }),
    enumerable: false,
  });
}

export default { publicClient, serviceClient };
