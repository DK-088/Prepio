import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../app.js';
import { parseEnv } from '../../config/env.js';
import { setExecutionProviderForTests } from '../../services/execution/executionFactory.js';
import { MockExecutionProvider } from '../../services/execution/MockExecutionProvider.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/preppilot_test_ide';

const testEnv = parseEnv({
  NODE_ENV: 'test',
  PORT: '5006',
  MONGODB_URI: TEST_MONGO_URI,
  CLIENT_URL: 'http://localhost:5173',
  LOG_LEVEL: 'silent',
  JWT_ACCESS_SECRET: 'test_access_secret_at_least_32_characters_long',
  JWT_REFRESH_SECRET: 'test_refresh_secret_at_least_32_characters_long',
  ACCESS_TOKEN_TTL: '15m',
  REFRESH_TOKEN_TTL_DAYS: '7',
  EXECUTION_PROVIDER: 'mock',
});

process.env.JWT_ACCESS_SECRET = testEnv.JWT_ACCESS_SECRET;
process.env.JWT_REFRESH_SECRET = testEnv.JWT_REFRESH_SECRET;
process.env.CLIENT_URL = testEnv.CLIENT_URL;
process.env.NODE_ENV = 'test';

describe('IDE & Code Execution Tests', () => {
  const app = createApp(testEnv);

  beforeAll(async () => {
    setExecutionProviderForTests(new MockExecutionProvider());
    await mongoose.connect(TEST_MONGO_URI);
  });

  beforeEach(async () => {
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
  });

  afterAll(async () => {
    setExecutionProviderForTests(null);
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    await mongoose.disconnect();
  });

  it('forbids EXECUTION_PROVIDER=mock in production', () => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        PORT: '5000',
        MONGODB_URI: 'mongodb://127.0.0.1:27017/preppilot_prod',
        CLIENT_URL: 'https://preppilot.example.com',
        JWT_ACCESS_SECRET: 'prod_access_secret_at_least_32_characters_long',
        JWT_REFRESH_SECRET: 'prod_refresh_secret_at_least_32_characters_long',
        EXECUTION_PROVIDER: 'mock',
      }),
    ).toThrow(/mock is strictly forbidden in production/);
  });

  it('runs code via provider adapter, enforces size limit, and isolates runs/snippets', async () => {
    const userA = await request(app).post('/api/v1/auth/register').send({
      name: 'User A',
      email: 'idea@example.com',
      password: 'StrongPassword123',
    });
    const userB = await request(app).post('/api/v1/auth/register').send({
      name: 'User B',
      email: 'ideb@example.com',
      password: 'StrongPassword123',
    });
    const tokenA = userA.body.data.accessToken as string;
    const tokenB = userB.body.data.accessToken as string;

    // Oversized source rejected
    const tooBig = await request(app)
      .post('/api/v1/code/run')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ language: 'javascript', sourceCode: 'a'.repeat(40 * 1024) });
    expect(tooBig.status).toBe(400);

    // Valid run via adapter
    const runRes = await request(app)
      .post('/api/v1/code/run')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        language: 'javascript',
        sourceCode: 'console.log("hello")',
        stdin: '42',
      });
    expect(runRes.status).toBe(200);
    expect(runRes.body.data.status).toBe('completed');
    expect(runRes.body.data.simulated).toBe(true);
    const runId = runRes.body.data.id as string;

    // User B cannot access User A's run
    const stolenRun = await request(app)
      .get(`/api/v1/code/runs/${runId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(stolenRun.status).toBe(404);

    // Snippet CRUD + isolation
    const snip = await request(app)
      .post('/api/v1/code-snippets')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Two Sum Draft',
        language: 'javascript',
        sourceCode: 'function twoSum() {}',
      });
    expect(snip.status).toBe(201);
    const snippetId = snip.body.data.id as string;

    const stolenDelete = await request(app)
      .delete(`/api/v1/code-snippets/${snippetId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(stolenDelete.status).toBe(404);

    const listA = await request(app)
      .get('/api/v1/code-snippets')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(listA.body.data).toHaveLength(1);
  });
});
