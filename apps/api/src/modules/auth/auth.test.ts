import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../app.js';
import { parseEnv } from '../../config/env.js';
import { UserModel } from '../users/user.model.js';

const TEST_MONGO_URI = 'mongodb://127.0.0.1:27017/preppilot_test_auth';

const testEnv = parseEnv({
  NODE_ENV: 'test',
  PORT: '5002',
  MONGODB_URI: TEST_MONGO_URI,
  CLIENT_URL: 'http://localhost:5173',
  LOG_LEVEL: 'silent',
  JWT_ACCESS_SECRET: 'test_access_secret_at_least_32_characters_long',
  JWT_REFRESH_SECRET: 'test_refresh_secret_at_least_32_characters_long',
  ACCESS_TOKEN_TTL: '15m',
  REFRESH_TOKEN_TTL_DAYS: '7',
});

// Ensure utils/tokens & middleware use the same test env values
process.env.JWT_ACCESS_SECRET = testEnv.JWT_ACCESS_SECRET;
process.env.JWT_REFRESH_SECRET = testEnv.JWT_REFRESH_SECRET;
process.env.CLIENT_URL = testEnv.CLIENT_URL;
process.env.NODE_ENV = 'test';

function extractRefreshCookie(setCookieHeader: string[] | string | undefined): string | undefined {
  const cookies = Array.isArray(setCookieHeader)
    ? setCookieHeader
    : setCookieHeader
      ? [setCookieHeader]
      : [];
  return cookies.find((c) => c.startsWith('pp_refresh_token='));
}

describe('Auth & Users Integration Tests', () => {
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

  it('registers a user, creates a personal workspace, sets HttpOnly cookie, and fetches /auth/me', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Ada Lovelace',
        email: 'ADA@Example.com',
        password: 'StrongPassword123',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('ada@example.com');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.workspace.type).toBe('personal');
    expect(res.body.data.workspace.role).toBe('owner');
    expect(res.body.data.accessToken).toBeTruthy();

    const refreshCookie = extractRefreshCookie(res.headers['set-cookie']);
    expect(refreshCookie).toBeTruthy();
    expect(refreshCookie).toContain('HttpOnly');

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${res.body.data.accessToken}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('ada@example.com');
    expect(meRes.body.data.workspace.id).toBe(res.body.data.workspace.id);
  });

  it('rejects duplicate email registration with 409 CONFLICT', async () => {
    const payload = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'StrongPassword123',
    };
    const first = await request(app).post('/api/v1/auth/register').send(payload);
    expect(first.status).toBe(201);

    const second = await request(app).post('/api/v1/auth/register').send(payload);
    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe('CONFLICT');
  });

  it('rotates refresh tokens and revokes family on token reuse', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      name: 'Grace Hopper',
      email: 'grace@example.com',
      password: 'StrongPassword123',
    });

    const cookie1 = extractRefreshCookie(reg.headers['set-cookie'])!;

    // Missing CSRF header must be blocked
    const blocked = await request(app).post('/api/v1/auth/refresh').set('Cookie', cookie1);
    expect(blocked.status).toBe(403);

    // Valid rotation
    const rotated = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie1)
      .set('X-Requested-With', 'PrepPilot');
    expect(rotated.status).toBe(200);
    const cookie2 = extractRefreshCookie(rotated.headers['set-cookie'])!;
    expect(cookie2).toBeTruthy();
    expect(cookie2).not.toBe(cookie1);

    // Replaying revoked cookie1 should fail and revoke cookie2's family
    const replay = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie1)
      .set('X-Requested-With', 'PrepPilot');
    expect(replay.status).toBe(401);

    const afterReplay = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie2)
      .set('X-Requested-With', 'PrepPilot');
    expect(afterReplay.status).toBe(401);
  });

  it('rejects disabled users even with an unexpired access token', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      name: 'Alan Turing',
      email: 'alan@example.com',
      password: 'StrongPassword123',
    });

    await UserModel.updateOne(
      { _id: reg.body.data.user.id },
      { $set: { status: 'disabled' } },
    );

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${reg.body.data.accessToken}`);

    expect(meRes.status).toBe(401);
  });

  it('logs out and revokes the refresh token session', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      name: 'Linus Torvalds',
      email: 'linus@example.com',
      password: 'StrongPassword123',
    });
    const cookie = extractRefreshCookie(reg.headers['set-cookie'])!;

    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie)
      .set('X-Requested-With', 'PrepPilot');
    expect(logoutRes.status).toBe(200);

    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie)
      .set('X-Requested-With', 'PrepPilot');
    expect(refreshRes.status).toBe(401);
  });

  it('isolates user profile/settings updates to the authenticated owner', async () => {
    const userA = await request(app).post('/api/v1/auth/register').send({
      name: 'User A',
      email: 'usera@example.com',
      password: 'StrongPassword123',
    });
    const userB = await request(app).post('/api/v1/auth/register').send({
      name: 'User B',
      email: 'userb@example.com',
      password: 'StrongPassword123',
    });

    const patchA = await request(app)
      .patch('/api/v1/users/me/settings')
      .set('Authorization', `Bearer ${userA.body.data.accessToken}`)
      .send({ theme: 'dark', colorPalette: 'midnight-blue', dailyStudyGoalMinutes: 120 });
    expect(patchA.status).toBe(200);
    expect(patchA.body.data.theme).toBe('dark');
    expect(patchA.body.data.colorPalette).toBe('midnight-blue');
    expect(patchA.body.data.dailyStudyGoalMinutes).toBe(120);

    const settingsB = await request(app)
      .get('/api/v1/users/me/settings')
      .set('Authorization', `Bearer ${userB.body.data.accessToken}`);
    expect(settingsB.status).toBe(200);
    expect(settingsB.body.data.theme).toBe('system');
    expect(settingsB.body.data.colorPalette).toBe('forest-green');
    expect(settingsB.body.data.dailyStudyGoalMinutes).toBe(90);
  });
});
