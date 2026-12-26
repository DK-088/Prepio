import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../app.js';
import { parseEnv } from '../../config/env.js';

const testEnv = parseEnv({
  NODE_ENV: 'test',
  PORT: '5001',
  MONGODB_URI: 'mongodb://127.0.0.1:27017/preppilot_test',
  CLIENT_URL: 'http://localhost:5173',
  LOG_LEVEL: 'silent',
  JWT_ACCESS_SECRET: 'test_access_secret_at_least_32_characters_long',
  JWT_REFRESH_SECRET: 'test_refresh_secret_at_least_32_characters_long',
});

describe('API Health & Error Envelopes', () => {
  const app = createApp(testEnv);

  it('returns 200 OK for GET /api/v1/health with standard envelope', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.headers['x-request-id']).toBeTruthy();
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.service).toBe('preppilot-api');
  });

  it('returns 503 when MongoDB is not connected on GET /api/v1/health/ready', async () => {
    const res = await request(app).get('/api/v1/health/ready');

    expect(res.status).toBe(503);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('not_ready');
    expect(res.body.data.database).toBe('disconnected');
  });

  it('returns 404 NOT_FOUND envelope for unknown routes', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Route GET /api/v1/does-not-exist not found',
      },
    });
  });

  it('fails fast when required environment variables are missing or invalid', () => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'development',
        PORT: '5000',
        MONGODB_URI: 'postgres://invalid',
        CLIENT_URL: 'http://localhost:5173',
      }),
    ).toThrow(/Invalid environment configuration/);
  });
});
