import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../app.js';
import { parseEnv } from '../../config/env.js';
import { seedLearningContent } from '../../scripts/seed.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/preppilot_test_interviews';

const testEnv = parseEnv({
  NODE_ENV: 'test',
  PORT: '5010',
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

describe('Interviews, Quizzes & Mock Tracking Integration Tests', () => {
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

  it('never leaks answer keys before submission, grades quizzes server-side, and isolates mock interviews', async () => {
    const userA = await request(app).post('/api/v1/auth/register').send({
      name: 'User A',
      email: 'inta@example.com',
      password: 'StrongPassword123',
    });
    const userB = await request(app).post('/api/v1/auth/register').send({
      name: 'User B',
      email: 'intb@example.com',
      password: 'StrongPassword123',
    });
    const tokenA = userA.body.data.accessToken as string;
    const tokenB = userB.body.data.accessToken as string;

    const listRes = await request(app)
      .get('/api/v1/interview-questions')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBeGreaterThanOrEqual(6);
    for (const q of listRes.body.data) {
      expect(q.correctOption).toBeUndefined();
      expect(q.answer).toBeUndefined();
      expect(q.explanation).toBeUndefined();
    }

    // Start quiz
    const startRes = await request(app)
      .post('/api/v1/quiz-attempts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'Quick Check', count: 3, timeLimitMinutes: 10 });
    expect(startRes.status).toBe(201);
    const attemptId = startRes.body.data.id as string;

    // Result endpoint blocks before submission
    const earlyResult = await request(app)
      .get(`/api/v1/quiz-attempts/${attemptId}/result`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(earlyResult.status).toBe(400);

    // Submit quiz
    const submitRes = await request(app)
      .post(`/api/v1/quiz-attempts/${attemptId}/submit`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        responses: startRes.body.data.questions.map((q: { id: string }) => ({
          questionId: q.id,
          selectedOption: 'A',
        })),
      });
    expect(submitRes.status).toBe(200);
    expect(submitRes.body.data.status).toBe('completed');
    expect(submitRes.body.data.breakdown).toHaveLength(3);

    // User B cannot view User A's mock interview
    const mockRes = await request(app)
      .post('/api/v1/mock-interviews')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'DSA Mock #1', interviewType: 'dsa', durationMinutes: 45 });
    expect(mockRes.status).toBe(201);

    const stolen = await request(app)
      .delete(`/api/v1/mock-interviews/${mockRes.body.data.id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(stolen.status).toBe(404);
  });
});
