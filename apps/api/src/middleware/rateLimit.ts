import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { sendError } from '../utils/apiResponse.js';

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  handler: (_req, res) => {
    sendError(res, {
      statusCode: 429,
      code: 'RATE_LIMITED',
      message: 'Too many authentication attempts. Please try again later.',
    });
  },
});

export const codeExecutionRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 15,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id ?? ipKeyGenerator(req.ip ?? '127.0.0.1'),
  skip: () => process.env.NODE_ENV === 'test',
  handler: (_req, res) => {
    sendError(res, {
      statusCode: 429,
      code: 'RATE_LIMITED',
      message: 'Too many code execution requests. Please wait a moment and try again.',
    });
  },
});
