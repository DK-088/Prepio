import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { CookieOptions, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';
import type { UserRole } from '@preppilot/shared-types';
import { getEnv } from '../config/env.js';

export const REFRESH_COOKIE_NAME = 'pp_refresh_token';

export interface AccessTokenPayload {
  sub: string;
  wid: string;
  role: UserRole;
}

export function signAccessToken(payload: AccessTokenPayload): string {
  const env = getEnv();
  const options: SignOptions = {
    expiresIn: env.ACCESS_TOKEN_TTL as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, options);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const env = getEnv();
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
  if (typeof decoded !== 'object' || decoded === null) {
    throw new Error('Invalid token payload');
  }
  const { sub, wid, role } = decoded as Record<string, unknown>;
  if (typeof sub !== 'string' || typeof wid !== 'string' || (role !== 'user' && role !== 'admin')) {
    throw new Error('Invalid token claims');
  }
  return { sub, wid, role };
}

export function generateRefreshToken(): {
  rawToken: string;
  tokenHash: string;
  familyId: string;
  expiresAt: Date;
} {
  const env = getEnv();
  const rawToken = randomBytes(48).toString('base64url');
  const tokenHash = hashToken(rawToken);
  const familyId = randomUUID();
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
  return { rawToken, tokenHash, familyId, expiresAt };
}

export function hashToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}

export function getRefreshCookieOptions(): CookieOptions {
  const env = getEnv();
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/api/v1/auth',
    maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
  };
}

export function setRefreshCookie(res: Response, rawToken: string): void {
  res.cookie(REFRESH_COOKIE_NAME, rawToken, getRefreshCookieOptions());
}

export function clearRefreshCookie(res: Response): void {
  const options = getRefreshCookieOptions();
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: options.httpOnly,
    sameSite: options.sameSite,
    secure: options.secure,
    path: options.path,
  });
}
