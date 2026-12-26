import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../app.js';
import { parseEnv } from '../../config/env.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/preppilot_test_notes';

const testEnv = parseEnv({
  NODE_ENV: 'test',
  PORT: '5005',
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

describe('Notes & Notebooks Integration Tests', () => {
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

  it('enforces ownership isolation, optimistic concurrency (409), and safe link validation', async () => {
    const userA = await request(app).post('/api/v1/auth/register').send({
      name: 'User A',
      email: 'notesa@example.com',
      password: 'StrongPassword123',
    });
    const userB = await request(app).post('/api/v1/auth/register').send({
      name: 'User B',
      email: 'notesb@example.com',
      password: 'StrongPassword123',
    });
    const tokenA = userA.body.data.accessToken as string;
    const tokenB = userB.body.data.accessToken as string;

    const nbRes = await request(app)
      .post('/api/v1/notebooks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'DSA Notebook' });
    expect(nbRes.status).toBe(201);
    const notebookId = nbRes.body.data.id as string;

    // Unsafe javascript: link rejected
    const badLink = await request(app)
      .post('/api/v1/notes')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        notebookId,
        title: 'Bad Note',
        content: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: 'Click',
                  marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }],
                },
              ],
            },
          ],
        },
      });
    expect(badLink.status).toBe(400);

    // Valid note creation
    const noteRes = await request(app)
      .post('/api/v1/notes')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        notebookId,
        title: 'Two Pointers Cheatsheet',
        tags: ['DSA', 'Arrays'],
        content: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: 'Move left and right pointers inward' }],
            },
          ],
        },
      });
    expect(noteRes.status).toBe(201);
    const noteId = noteRes.body.data.id as string;
    expect(noteRes.body.data.version).toBe(1);

    // User B cannot access or edit User A's note or notebook
    const stolenRead = await request(app)
      .get(`/api/v1/notes/${noteId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(stolenRead.status).toBe(404);

    const stolenCreate = await request(app)
      .post('/api/v1/notes')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ notebookId, title: 'Intrude' });
    expect(stolenCreate.status).toBe(404);

    // Valid update increments version to 2
    const update1 = await request(app)
      .patch(`/api/v1/notes/${noteId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'Two Pointers Updated', expectedVersion: 1 });
    expect(update1.status).toBe(200);
    expect(update1.body.data.version).toBe(2);

    // Stale expectedVersion=1 returns 409 CONFLICT
    const staleUpdate = await request(app)
      .patch(`/api/v1/notes/${noteId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'Stale Write', expectedVersion: 1 });
    expect(staleUpdate.status).toBe(409);
    expect(staleUpdate.body.error.code).toBe('CONFLICT');

    // Search finds server-extracted plainText
    const searchRes = await request(app)
      .get('/api/v1/notes?q=inward')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data).toHaveLength(1);

    // Non-empty notebook delete requires cascade
    const blockedDelete = await request(app)
      .delete(`/api/v1/notebooks/${notebookId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(blockedDelete.status).toBe(409);

    const cascadeDelete = await request(app)
      .delete(`/api/v1/notebooks/${notebookId}?cascade=true`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(cascadeDelete.status).toBe(200);
  });
});
