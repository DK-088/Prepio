import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../app.js';
import { parseEnv } from '../../config/env.js';
import { seedLearningContent } from '../../scripts/seed.js';
import { calculateNextRevisionInterval } from './revisionScheduler.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/preppilot_test_revision';

const testEnv = parseEnv({
  NODE_ENV: 'test',
  PORT: '5009',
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

describe('Revision Scheduler Unit Tests', () => {
  it('calculates intervals and progressive extensions accurately', () => {
    expect(calculateNextRevisionInterval('difficult', 7, 2)).toBe(1);
    expect(calculateNextRevisionInterval('medium', 1, 0)).toBe(3);
    expect(calculateNextRevisionInterval('easy', 1, 0)).toBe(7);
    expect(calculateNextRevisionInterval('very_easy', 1, 0)).toBe(14);
    expect(calculateNextRevisionInterval('very_easy', 14, 1)).toBeGreaterThan(14);
    expect(calculateNextRevisionInterval('very_easy', 50, 5)).toBe(60);
  });
});

describe('Revision, Dashboard & Search Integration Tests', () => {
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

  it('auto-creates revision task on topic completion without duplicates and preserves completed status', async () => {
    const userA = await request(app).post('/api/v1/auth/register').send({
      name: 'User A',
      email: 'reva@example.com',
      password: 'StrongPassword123',
    });
    const tokenA = userA.body.data.accessToken as string;

    const topicRes = await request(app)
      .get('/api/v1/learning-paths/dsa/topics/array-fundamentals')
      .set('Authorization', `Bearer ${tokenA}`);
    const topicId = topicRes.body.data.topic.id as string;

    // Complete all 6 activities twice
    const full = {
      activities: {
        concept: true,
        examples: true,
        coding: true,
        problems: true,
        notes: true,
        revision: true,
      },
    };
    await request(app)
      .put(`/api/v1/topics/${topicId}/progress`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send(full);
    await request(app)
      .put(`/api/v1/topics/${topicId}/progress`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send(full);

    const revList = await request(app)
      .get('/api/v1/revision/tasks?status=pending')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(revList.status).toBe(200);
    expect(revList.body.data).toHaveLength(1);
    const taskId = revList.body.data[0].id as string;

    // Complete revision with 'easy' -> schedules next at +7 days
    const doneRes = await request(app)
      .post(`/api/v1/revision/tasks/${taskId}/complete`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ difficultyRating: 'easy', notes: 'Felt clear' });
    expect(doneRes.status).toBe(200);
    expect(doneRes.body.data.nextTask.intervalDays).toBe(7);

    // Original topic progress MUST stay completed
    const progRes = await request(app)
      .get('/api/v1/learning-paths/dsa/progress')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(progRes.body.data.topicProgress[topicId].status).toBe('completed');

    // Dashboard summary matches real DB records
    const dashRes = await request(app)
      .get('/api/v1/dashboard/summary')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.topicsCompleted).toBe(1);
    expect(dashRes.body.data.weeklyActivity).toHaveLength(7);

    // Search returns matching topic & problem
    const searchRes = await request(app)
      .get('/api/v1/search?q=Array')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.topics.length).toBeGreaterThanOrEqual(1);
    expect(searchRes.body.data.problems.length).toBeGreaterThanOrEqual(1);
  });
});
