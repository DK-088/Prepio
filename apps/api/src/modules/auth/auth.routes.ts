import { Router } from 'express';
import { loginSchema, registerSchema } from '@preppilot/validation';
import { requireAuth } from '../../middleware/auth.js';
import { verifyCsrfProtection } from '../../middleware/csrf.js';
import { authRateLimiter } from '../../middleware/rateLimit.js';
import { validate } from '../../middleware/validate.js';
import {
  loginHandler,
  logoutHandler,
  meHandler,
  refreshHandler,
  registerHandler,
} from './auth.controller.js';

export const authRouter = Router();

authRouter.post('/register', authRateLimiter, validate({ body: registerSchema }), registerHandler);
authRouter.post('/login', authRateLimiter, validate({ body: loginSchema }), loginHandler);
authRouter.post('/refresh', verifyCsrfProtection, refreshHandler);
authRouter.post('/logout', verifyCsrfProtection, logoutHandler);
authRouter.get('/me', requireAuth, meHandler);
