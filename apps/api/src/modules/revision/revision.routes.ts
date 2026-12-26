import { Router } from 'express';
import {
  completeRevisionTaskSchema,
  createRevisionTaskSchema,
  idParamSchema,
  revisionQuerySchema,
} from '@preppilot/validation';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  completeRevisionTask,
  createRevisionTask,
  listRevisionTasks,
  skipRevisionTask,
} from './revision.service.js';

export const revisionRouter = Router();

revisionRouter.get(
  '/revision/tasks',
  requireAuth,
  validate({ query: revisionQuerySchema }),
  async (req, res, next) => {
    try {
      const items = await listRevisionTasks(
        req.user!.id,
        req.user!.workspaceId,
        req.query as never,
      );
      sendSuccess(res, items);
    } catch (error) {
      next(error);
    }
  },
);

revisionRouter.post(
  '/revision/tasks',
  requireAuth,
  validate({ body: createRevisionTaskSchema }),
  async (req, res, next) => {
    try {
      const created = await createRevisionTask(req.user!.id, req.user!.workspaceId, req.body);
      sendSuccess(res, created, { statusCode: 201, message: 'Revision scheduled' });
    } catch (error) {
      next(error);
    }
  },
);

revisionRouter.post(
  '/revision/tasks/:id/complete',
  requireAuth,
  validate({ params: idParamSchema, body: completeRevisionTaskSchema }),
  async (req, res, next) => {
    try {
      const result = await completeRevisionTask(
        req.user!.id,
        req.user!.workspaceId,
        String(req.params.id),
        req.body,
      );
      sendSuccess(res, result, { message: 'Revision completed and next review scheduled' });
    } catch (error) {
      next(error);
    }
  },
);

revisionRouter.post(
  '/revision/tasks/:id/skip',
  requireAuth,
  validate({ params: idParamSchema }),
  async (req, res, next) => {
    try {
      const skipped = await skipRevisionTask(
        req.user!.id,
        req.user!.workspaceId,
        String(req.params.id),
      );
      sendSuccess(res, skipped, { message: 'Revision skipped' });
    } catch (error) {
      next(error);
    }
  },
);
