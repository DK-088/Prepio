import { Router } from 'express';
import { updateProfileSchema, updateSettingsSchema } from '@preppilot/validation';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  getMeProfileHandler,
  getMeSettingsHandler,
  patchMeProfileHandler,
  patchMeSettingsHandler,
} from './users.controller.js';

export const usersRouter = Router();

usersRouter.use(requireAuth);
usersRouter.get('/me', getMeProfileHandler);
usersRouter.patch('/me', validate({ body: updateProfileSchema }), patchMeProfileHandler);
usersRouter.get('/me/settings', getMeSettingsHandler);
usersRouter.patch(
  '/me/settings',
  validate({ body: updateSettingsSchema }),
  patchMeSettingsHandler,
);
