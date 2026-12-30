import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('health endpoints', () => {
  it('GET /health returns liveness without requiring auth', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ok');
    expect(typeof res.body.data.uptimeSeconds).toBe('number');
  });

  it('GET /api/v1/health returns the same payload', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ok');
  });

  it('readiness responds with a valid envelope and never leaks config', async () => {
    const res = await request(app).get('/api/v1/health/ready');
    // 200 when the DB answers, 503 when it cannot — both are valid shapes.
    expect([200, 503]).toContain(res.status);
    expect(res.body.data).toHaveProperty('status');
    expect(res.body.data).toHaveProperty('checks');

    const serialised = JSON.stringify(res.body);
    expect(serialised).not.toMatch(/service-role/i);
    expect(serialised).not.toMatch(/test-service-role-key/);
    expect(serialised).not.toMatch(/supabase\.co\/rest/i);
  });

  it('exposes the API description at the root', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('DUHAHE.ONLINE API');
  });
});

describe('security headers', () => {
  it('sets helmet headers and hides the framework fingerprint', async () => {
    const res = await request(app).get('/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBeDefined();
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('never echoes an Authorization header back to the client', async () => {
    const res = await request(app)
      .get('/api/v1/does-not-exist')
      .set('Authorization', 'Bearer super-secret-token');
    expect(res.status).toBe(404);
    expect(JSON.stringify(res.body)).not.toContain('super-secret-token');
  });
});

describe('error envelope', () => {
  it('returns the documented 404 shape with a request id', async () => {
    const res = await request(app).get('/api/v1/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
    expect(typeof res.body.error.message).toBe('string');
    expect(res.body.requestId).toBeTruthy();
    expect(res.headers['x-request-id']).toBe(res.body.requestId);
  });

  it('echoes a safe caller-supplied request id', async () => {
    const res = await request(app)
      .get('/health')
      .set('X-Request-Id', 'abc12345-trace');
    expect(res.headers['x-request-id']).toBe('abc12345-trace');
  });

  it('rejects a malformed JSON body with 400, not a stack trace', async () => {
    const res = await request(app)
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{"broken":');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
    expect(JSON.stringify(res.body)).not.toMatch(/at Object\.|node_modules/);
  });

  it('never returns a stack trace', async () => {
    const res = await request(app).get('/api/v1/nope');
    expect(JSON.stringify(res.body)).not.toMatch(/\\n\s+at\s/);
  });
});
