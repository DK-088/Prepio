import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../app.js';
import { parseEnv } from '../../config/env.js';
import { seedLearningContent } from '../../scripts/seed.js';
import { LearningPathModel } from './learningPath.model.js';
import { LessonModel } from './lesson.model.js';
import { ModuleModel } from './module.model.js';
import { TopicModel } from './topic.model.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/preppilot_test_learning';

const testEnv = parseEnv({
  NODE_ENV: 'test',
  PORT: '5003',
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

describe('Learning Catalogue & Seed Integration Tests', () => {
  const app = createApp(testEnv);
  let accessToken = '';

  beforeAll(async () => {
    await mongoose.connect(TEST_MONGO_URI);
  });

  beforeEach(async () => {
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    const reg = await request(app).post('/api/v1/auth/register').send({
      name: 'Learner One',
      email: 'learner@example.com',
      password: 'StrongPassword123',
    });
    accessToken = reg.body.data.accessToken as string;
  });

  afterAll(async () => {
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    await mongoose.disconnect();
  });

  it('seeds idempotently without duplicating records or changing _id values', async () => {
    const first = await seedLearningContent();
    const dsaFirst = await LearningPathModel.findOne({ slug: 'dsa' }).lean();
    const arraysFirst = await TopicModel.findOne({ slug: 'array-fundamentals' }).lean();

    const second = await seedLearningContent();
    const dsaSecond = await LearningPathModel.findOne({ slug: 'dsa' }).lean();
    const arraysSecond = await TopicModel.findOne({ slug: 'array-fundamentals' }).lean();

    expect(second).toEqual(first);
    expect(dsaSecond?._id.toString()).toBe(dsaFirst?._id.toString());
    expect(arraysSecond?._id.toString()).toBe(arraysFirst?._id.toString());

    expect(await LearningPathModel.countDocuments()).toBe(first.pathsUpserted);
    expect(await ModuleModel.countDocuments()).toBe(first.modulesUpserted);
    expect(await TopicModel.countDocuments()).toBe(first.topicsUpserted);
    expect(await LessonModel.countDocuments()).toBe(first.lessonsUpserted);
  });

  it('filters out draft paths and returns ordered DSA modules, topics, and lessons', async () => {
    await seedLearningContent();

    const pathsRes = await request(app)
      .get('/api/v1/learning-paths')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(pathsRes.status).toBe(200);
    // Only DSA is published in initial seed; 6 draft paths are hidden
    expect(pathsRes.body.data).toHaveLength(1);
    expect(pathsRes.body.data[0].slug).toBe('dsa');
    expect(pathsRes.body.data[0].moduleCount).toBe(14);
    expect(pathsRes.body.data[0].topicCount).toBeGreaterThanOrEqual(25);

    const draftRes = await request(app)
      .get('/api/v1/learning-paths/javascript')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(draftRes.status).toBe(404);

    const modulesRes = await request(app)
      .get('/api/v1/learning-paths/dsa/modules')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(modulesRes.status).toBe(200);
    expect(modulesRes.body.data[0].sequence).toBe(1);
    expect(modulesRes.body.data[1].slug).toBe('arrays');
    expect(modulesRes.body.data[1].topics[0].slug).toBe('array-fundamentals');

    const topicRes = await request(app)
      .get('/api/v1/learning-paths/dsa/topics/array-fundamentals')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(topicRes.status).toBe(200);
    expect(topicRes.body.data.path.slug).toBe('dsa');
    expect(topicRes.body.data.module.slug).toBe('arrays');
    expect(topicRes.body.data.lessons).toHaveLength(1);
    expect(topicRes.body.data.lessons[0].contentBlocks.length).toBeGreaterThan(5);
  });

  it('rejects invalid ObjectIds with 400 VALIDATION_ERROR', async () => {
    const res = await request(app)
      .get('/api/v1/topics/not-a-valid-id')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
