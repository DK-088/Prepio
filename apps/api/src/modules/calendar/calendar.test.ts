import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../app.js';
import { parseEnv } from '../../config/env.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/preppilot_test_calendar';

const testEnv = parseEnv({
  NODE_ENV: 'test',
  PORT: '5008',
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

describe('Calendar & Study Sessions Integration Tests', () => {
  const app = createApp(testEnv);

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGO_URI);
  });

  beforeEach(async () => {
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
  });

  afterAll(async () => {
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    await mongoose.disconnect();
  });

  it('validates ranges, deduplicates clientRequestId, isolates users, and guards single active session', async () => {
    const userA = await request(app).post('/api/v1/auth/register').send({
      name: 'User A',
      email: 'cala@example.com',
      password: 'StrongPassword123',
    });
    const userB = await request(app).post('/api/v1/auth/register').send({
      name: 'User B',
      email: 'calb@example.com',
      password: 'StrongPassword123',
    });
    const tokenA = userA.body.data.accessToken as string;
    const tokenB = userB.body.data.accessToken as string;

    // Invalid date range rejected
    const badRange = await request(app)
      .post('/api/v1/calendar/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Bad Task',
        scheduledStart: '2026-12-26T12:00:00.000Z',
        scheduledEnd: '2026-12-26T11:00:00.000Z',
      });
    expect(badRange.status).toBe(400);

    // Idempotent create with clientRequestId
    const payload = {
      title: 'Study Arrays',
      taskType: 'learn',
      scheduledStart: '2026-12-26T10:00:00.000Z',
      scheduledEnd: '2026-12-26T11:00:00.000Z',
      estimatedMinutes: 60,
      clientRequestId: 'req-arrays-1',
    };
    const t1 = await request(app)
      .post('/api/v1/calendar/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(payload);
    const t2 = await request(app)
      .post('/api/v1/calendar/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(payload);
    expect(t1.status).toBe(201);
    expect(t2.body.data.id).toBe(t1.body.data.id);
    const taskId = t1.body.data.id as string;

    // User B cannot access User A's task
    const stolen = await request(app)
      .get(`/api/v1/calendar/tasks/${taskId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(stolen.status).toBe(404);

    // Single active study session enforcement
    const s1 = await request(app)
      .post('/api/v1/study-sessions/start')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ calendarTaskId: taskId });
    expect(s1.status).toBe(201);
    const sessionId = s1.body.data.id as string;

    const s2 = await request(app)
      .post('/api/v1/study-sessions/start')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({});
    expect(s2.status).toBe(409);

    // Stop computes durationMinutes & increments task actualMinutes
    const stopped = await request(app)
      .post(`/api/v1/study-sessions/${sessionId}/stop`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ notes: 'Good session' });
    expect(stopped.status).toBe(200);
    expect(stopped.body.data.status).toBe('completed');
    expect(stopped.body.data.durationMinutes).toBeGreaterThanOrEqual(1);

    const taskAfter = await request(app)
      .get(`/api/v1/calendar/tasks/${taskId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(taskAfter.body.data.actualMinutes).toBeGreaterThanOrEqual(1);

    // Complete task
    const completed = await request(app)
      .post(`/api/v1/calendar/tasks/${taskId}/complete`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(completed.status).toBe(200);
    expect(completed.body.data.status).toBe('completed');
  });
});
