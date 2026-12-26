import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../app.js';
import { parseEnv } from '../../config/env.js';
import { seedLearningContent } from '../../scripts/seed.js';
import type { CodeExecutionProvider } from '../../services/execution/CodeExecutionProvider.js';
import { setExecutionProviderForTests } from '../../services/execution/executionFactory.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/preppilot_test_problems';

const testEnv = parseEnv({
  NODE_ENV: 'test',
  PORT: '5007',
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

const stubGradingProvider: CodeExecutionProvider = {
  name: 'stub-grader',
  async run(input) {
    if (input.sourceCode.includes('CORRECT')) {
      const expectedByInput: Record<string, string> = {
        '1 2 3 4 5': '15',
        '-2 7 -5': '0',
        '100 200 300': '600',
      };
      return {
        providerName: 'stub-grader',
        status: 'completed',
        stdout: expectedByInput[input.stdin ?? ''] ?? '0',
        runtimeMs: 15,
        memoryKb: 2048,
      };
    }
    return {
      providerName: 'stub-grader',
      status: 'completed',
      stdout: 'wrong',
      runtimeMs: 10,
      memoryKb: 1024,
    };
  },
  async getStatus(providerRunId) {
    return { providerName: 'stub-grader', providerRunId, status: 'completed' };
  },
};

describe('Problems & Submissions Integration Tests', () => {
  const app = createApp(testEnv);

  beforeAll(async () => {
    setExecutionProviderForTests(stubGradingProvider);
    await mongoose.connect(TEST_MONGO_URI);
  });

  beforeEach(async () => {
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    await seedLearningContent();
  });

  afterAll(async () => {
    setExecutionProviderForTests(null);
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    await mongoose.disconnect();
  });

  it('never leaks hidden tests or editorial on problem detail, and updates progress only when accepted', async () => {
    const userA = await request(app).post('/api/v1/auth/register').send({
      name: 'User A',
      email: 'proba@example.com',
      password: 'StrongPassword123',
    });
    const userB = await request(app).post('/api/v1/auth/register').send({
      name: 'User B',
      email: 'probb@example.com',
      password: 'StrongPassword123',
    });
    const tokenA = userA.body.data.accessToken as string;
    const tokenB = userB.body.data.accessToken as string;

    const listRes = await request(app)
      .get('/api/v1/problems')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBeGreaterThanOrEqual(10);

    const detailRes = await request(app)
      .get('/api/v1/problems/array-sum')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.hiddenTestCaseSetId).toBeUndefined();
    expect(detailRes.body.data.editorial).toBeUndefined();
    expect(detailRes.body.data.testCases).toBeUndefined();
    const problemId = detailRes.body.data.id as string;

    // Dedicated editorial endpoint returns solution
    const edRes = await request(app)
      .get('/api/v1/problems/array-sum/editorial')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(edRes.status).toBe(200);
    expect(edRes.body.data.explanation).toBeTruthy();

    // Wrong submission keeps userStatus = attempted
    const failSub = await request(app)
      .post(`/api/v1/problems/${problemId}/submit`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ language: 'javascript', sourceCode: '// WRONG' });
    expect(failSub.status).toBe(201);
    expect(failSub.body.data.status).toBe('wrong_answer');
    expect(failSub.body.data.passedTestCases).toBe(0);

    const afterFail = await request(app)
      .get('/api/v1/problems/array-sum')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(afterFail.body.data.userStatus).toBe('attempted');

    // Accepted submission updates solved status & topic progress
    const passSub = await request(app)
      .post(`/api/v1/problems/${problemId}/submit`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ language: 'javascript', sourceCode: '// CORRECT' });
    expect(passSub.status).toBe(201);
    expect(passSub.body.data.status).toBe('accepted');
    expect(passSub.body.data.passedTestCases).toBe(3);

    const afterPass = await request(app)
      .get('/api/v1/problems/array-sum')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(afterPass.body.data.userStatus).toBe('solved');

    const progressRes = await request(app)
      .get('/api/v1/learning-paths/dsa/progress')
      .set('Authorization', `Bearer ${tokenA}`);
    const topicId = detailRes.body.data.topicId as string;
    expect(progressRes.body.data.topicProgress[topicId].activities.problems).toBe(true);

    // User B cannot view User A's submission
    const stolenSub = await request(app)
      .get(`/api/v1/submissions/${passSub.body.data.id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(stolenSub.status).toBe(404);
  });
});
