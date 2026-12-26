import { Router } from 'express';
import {
  calendarTaskQuerySchema,
  createCalendarTaskSchema,
  idParamSchema,
  startStudySessionSchema,
  stopStudySessionSchema,
  updateCalendarTaskSchema,
} from '@preppilot/validation';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  cancelTaskHandler,
  completeTaskHandler,
  createTaskHandler,
  discardSessionHandler,
  getActiveSessionHandler,
  getTaskHandler,
  listTasksHandler,
  startSessionHandler,
  stopSessionHandler,
  updateTaskHandler,
} from './calendar.controller.js';

export const calendarRouter = Router();

calendarRouter.get(
  '/calendar/tasks',
  requireAuth,
  validate({ query: calendarTaskQuerySchema }),
  listTasksHandler,
);
calendarRouter.post(
  '/calendar/tasks',
  requireAuth,
  validate({ body: createCalendarTaskSchema }),
  createTaskHandler,
);
calendarRouter.get(
  '/calendar/tasks/:id',
  requireAuth,
  validate({ params: idParamSchema }),
  getTaskHandler,
);
calendarRouter.patch(
  '/calendar/tasks/:id',
  requireAuth,
  validate({ params: idParamSchema, body: updateCalendarTaskSchema }),
  updateTaskHandler,
);
calendarRouter.post(
  '/calendar/tasks/:id/complete',
  requireAuth,
  validate({ params: idParamSchema }),
  completeTaskHandler,
);
calendarRouter.post(
  '/calendar/tasks/:id/cancel',
  requireAuth,
  validate({ params: idParamSchema }),
  cancelTaskHandler,
);

calendarRouter.get('/study-sessions/active', requireAuth, getActiveSessionHandler);
calendarRouter.post(
  '/study-sessions/start',
  requireAuth,
  validate({ body: startStudySessionSchema }),
  startSessionHandler,
);
calendarRouter.post(
  '/study-sessions/:id/stop',
  requireAuth,
  validate({ params: idParamSchema, body: stopStudySessionSchema }),
  stopSessionHandler,
);
calendarRouter.post(
  '/study-sessions/:id/discard',
  requireAuth,
  validate({ params: idParamSchema }),
  discardSessionHandler,
);
