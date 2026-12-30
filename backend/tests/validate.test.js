import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { z } from 'zod';
import { validate } from '../src/middleware/validate.middleware.js';
import { requestId } from '../src/middleware/requestId.middleware.js';
import { errorHandler } from '../src/middleware/error.middleware.js';

const CreateThing = z.object({
  name: z.string().min(3).max(20),
  quantity: z.coerce.number().int().positive(),
});

function buildApp(schema) {
  const app = express();
  app.use(requestId);
  app.use(express.json());
  app.post(
    '/things',
    validate({ body: schema }),
    (req, res) => res.status(201).json({ received: req.body }),
  );
  app.use(errorHandler);
  return app;
}

describe('request validation', () => {
  it('accepts a valid body and returns the parsed (coerced) value', async () => {
    const app = buildApp(CreateThing);
    const res = await request(app).post('/things').send({ name: 'widget', quantity: '4' });
    expect(res.status).toBe(201);
    expect(res.body.received).toEqual({ name: 'widget', quantity: 4 });
    expect(typeof res.body.received.quantity).toBe('number');
  });

  it('rejects a missing required field with 422 and field details', async () => {
    const app = buildApp(CreateThing);
    const res = await request(app).post('/things').send({ name: 'widget' });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.error.details.body)).toBe(true);
    expect(res.body.error.details.body[0].path).toBe('quantity');
  });

  it('rejects a too-short string with a per-field message', async () => {
    const app = buildApp(CreateThing);
    const res = await request(app).post('/things').send({ name: 'ab', quantity: 1 });
    expect(res.status).toBe(422);
    const paths = res.body.error.details.body.map((d) => d.path);
    expect(paths).toContain('name');
  });

  it('rejects a non-numeric quantity even after coercion', async () => {
    const app = buildApp(CreateThing);
    const res = await request(app).post('/things').send({ name: 'widget', quantity: 'abc' });
    expect(res.status).toBe(422);
  });

  it('strips unknown keys instead of passing them downstream', async () => {
    const app = buildApp(CreateThing);
    const res = await request(app)
      .post('/things')
      .send({ name: 'widget', quantity: 1, isAdmin: true, role: 'ADMIN' });

    expect(res.status).toBe(201);
    expect(res.body.received).toEqual({ name: 'widget', quantity: 1 });
    expect(res.body.received).not.toHaveProperty('isAdmin');
    expect(res.body.received).not.toHaveProperty('role');
  });

  it('uses the documented error envelope', async () => {
    const app = buildApp(CreateThing);
    const res = await request(app).post('/things').send({});
    expect(res.body).toHaveProperty('error');
    expect(res.body.error).toHaveProperty('code');
    expect(res.body.error).toHaveProperty('message');
    expect(res.body).toHaveProperty('requestId');
  });
});
