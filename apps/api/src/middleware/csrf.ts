import type { RequestHandler } from 'express';
import { getEnv } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const CSRF_HEADER_NAME = 'x-requested-with';
export const CSRF_HEADER_VALUE = 'PrepPilot';

export const verifyCsrfProtection: RequestHandler = (req, _res, next) => {
  const env = getEnv();

  // Require custom header (cannot be set by simple cross-site form POSTs)
  const customHeader = req.header(CSRF_HEADER_NAME);
  if (customHeader !== CSRF_HEADER_VALUE) {
    next(
      new AppError({
        statusCode: 403,
        code: 'FORBIDDEN',
        message: 'Invalid request origin protection header',
      }),
    );
    return;
  }

  // Verify Origin header when present
  const origin = req.header('origin');
  if (origin) {
    const allowedOrigin = new URL(env.CLIENT_URL).origin;
    if (origin !== allowedOrigin) {
      next(
        new AppError({
          statusCode: 403,
          code: 'FORBIDDEN',
          message: 'Request origin is not allowed',
        }),
      );
      return;
    }
  }

  next();
};
