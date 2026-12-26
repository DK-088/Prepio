import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../app.js';
import { parseEnv } from '../../config/env.js';
import { seedLearningContent } from '../../scripts/seed.js';
import { calculateTopicProgress } from './progressCalculator.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/preppilot_test_progress';

const testEnv = parseEnv({
  NODE_ENV: 'test',
  PORT: '5004',
  MONGODB_URI: TEST_MONGO_URI,
  CLIENT_URL: 'http://localhost:5173',
  LOG_LEVEL: 'silent',
  JWT_ACCESS_SECRET: 'test_access_secret_at_least_32_characters_long',
  JWT_REFRESH_SECRET: 'test_refresh_secret_at_least_32_characters_long',
  ACCESS_TOKEN_TTL: '15m',
  REFRESH_TOKEN_TTL_DAYS: '7',
});

process.env.JWT_ACCESS_SECRET = testEnv.JWT_ACCESS_SECRET;
process.env.JWT_REFRESH_SECRET = testEnv.JWT_REFRESH_SECRET;
process.env.CLIENT_URL = testEnv.CLIENT_URL;
process.env.NODE_ENV = 'test';

describe('Progress Calculator Unit Tests', () => {
  it('computes percentages accurately across the 6 activity weights', () => {
    expect(
      calculateTopicProgress({
        concept: false,
        examples: false,
        coding: false,
        problems: false,
        notes: false,
        revision: false,
      }),
    ).toEqual({ completionPercentage: 0, status: 'not_started' });

    expect(
      calculateTopicProgress({
        concept: true,
        examples: true,
        coding: false,
        problems: false,
        notes: true,
        revision: false,
      }),
    ).toEqual({ completionPercentage: 45, status: 'in_progress' });

    expect(
      calculateTopicProgress({
        concept: true,
        examples: true,
        coding: true,
        problems: true,
        notes: true,
        revision: true,
      }),
    ).toEqual({ completionPercentage: 100, status: 'completed' });
  });
});

describe('Learning Progress Integration Tests', () => {
  const app = createApp(testEnv);

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGO_URI);
  });

  beforeEach(async () => {
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    await seedLearningContent();
  });

  afterAll(async () => {
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    await mongoose.disconnect();
  });

  it('rejects client-supplied completionPercentage and isolates progress per user', async () => {
    const userA = await request(app).post('/api/v1/auth/register').send({
      name: 'User A',
      email: 'a@example.com',
      password: 'StrongPassword123',
    });
    const userB = await request(app).post('/api/v1/auth/register').send({
      name: 'User B',
      email: 'b@example.com',
      password: 'StrongPassword123',
    });
    const tokenA = userA.body.data.accessToken as string;
    const tokenB = userB.body.data.accessToken as string;

    const pathRes = await request(app)
      .get('/api/v1/learning-paths/dsa')
      .set('Authorization', `Bearer ${tokenA}`);
    const pathId = pathRes.body.data.id as string;

    const topicRes = await request(app)
      .get('/api/v1/learning-paths/dsa/topics/array-fundamentals')
      .set('Authorization', `Bearer ${tokenA}`);
    const topicId = topicRes.body.data.topic.id as string;

    // Idempotent enrollment
    const enroll1 = await request(app)
      .post(`/api/v1/learning-paths/${pathId}/enroll`)
      .set('Authorization', `Bearer ${tokenA}`);
    const enroll2 = await request(app)
      .post(`/api/v1/learning-paths/${pathId}/enroll`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(enroll1.status).toBe(200);
    expect(enroll2.body.data.id).toBe(enroll1.body.data.id);

    // Client trying to spoof completionPercentage must be rejected
    const spoof = await request(app)
      .put(`/api/v1/topics/${topicId}/progress`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ activities: { concept: true }, completionPercentage: 100 });
    expect(spoof.status).toBe(400);
    expect(spoof.body.error.code).toBe('VALIDATION_ERROR');

    // Valid update computes 35% on server (concept 20 + examples 15)
    const updateA = await request(app)
      .put(`/api/v1/topics/${topicId}/progress`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ activities: { concept: true, examples: true } });
    expect(updateA.status).toBe(200);
    expect(updateA.body.data.completionPercentage).toBe(35);
    expect(updateA.body.data.status).toBe('in_progress');

    // User B must remain untouched
    const summaryB = await request(app)
      .get('/api/v1/learning-paths/dsa/progress')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(summaryB.status).toBe(200);
    expect(summaryB.body.data.enrolled).toBe(false);
    expect(summaryB.body.data.topicProgress[topicId]).toBeUndefined();
    expect(summaryB.body.data.overallCompletionPercentage).toBe(0);
  });
});
