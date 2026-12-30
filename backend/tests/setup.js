/**
 * Runs before every test file.
 *
 * Supplies a complete, syntactically valid environment so src/config/env.js
 * can parse it. The keys below are FAKE: no request in this suite ever reaches
 * a real Supabase project, and nothing here is a real credential.
 */
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
process.env.PORT = '4999';
process.env.CORS_ORIGIN = 'http://localhost:5173';
process.env.API_BASE_PATH = '/api/v1';
process.env.SUPABASE_URL = 'https://test-project.supabase.co';
process.env.SUPABASE_ANON_KEY = 'test-anon-key-00000000000000000000';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key-000000000000';
process.env.AFRIPAY_ENV = 'disabled';
process.env.RATE_LIMIT_MAX = '1000';
process.env.RATE_LIMIT_AUTH_MAX = '1000';
