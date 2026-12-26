import { Router } from 'express';
import {
  objectIdSchema,
  pathTopicSlugParamsSchema,
  progressQuerySchema,
  slugParamSchema,
  updateTopicProgressSchema,
  z,
} from '@preppilot/validation';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  getLessonByIdHandler,
  getPathBySlugHandler,
  getPathModulesHandler,
  getTopicByIdHandler,
  getTopicByPathAndSlugHandler,
  listModuleTopicsHandler,
  listPathsHandler,
  listTopicLessonsHandler,
} from './learning.controller.js';
import {
  enrollPathHandler,
  getPathProgressHandler,
  listProgressHandler,
  updateTopicProgressHandler,
} from './progress.controller.js';

export const learningRouter = Router();

// Attach requireAuth per-route so unknown /api/v1/* paths fall through to 404 NOT_FOUND
learningRouter.get('/learning-paths', requireAuth, listPathsHandler);
learningRouter.get(
  '/learning-paths/:slug',
  requireAuth,
  validate({ params: slugParamSchema }),
  getPathBySlugHandler,
);
learningRouter.get(
  '/learning-paths/:slug/modules',
  requireAuth,
  validate({ params: slugParamSchema }),
  getPathModulesHandler,
);
learningRouter.get(
  '/learning-paths/:pathSlug/topics/:topicSlug',
  requireAuth,
  validate({ params: pathTopicSlugParamsSchema }),
  getTopicByPathAndSlugHandler,
);

learningRouter.get(
  '/modules/:moduleId/topics',
  requireAuth,
  validate({ params: z.object({ moduleId: objectIdSchema }) }),
  listModuleTopicsHandler,
);
learningRouter.get(
  '/topics/:topicId',
  requireAuth,
  validate({ params: z.object({ topicId: objectIdSchema }) }),
  getTopicByIdHandler,
);
learningRouter.get(
  '/topics/:topicId/lessons',
  requireAuth,
  validate({ params: z.object({ topicId: objectIdSchema }) }),
  listTopicLessonsHandler,
);
learningRouter.get(
  '/lessons/:lessonId',
  requireAuth,
  validate({ params: z.object({ lessonId: objectIdSchema }) }),
  getLessonByIdHandler,
);

// Enrollment & Progress routes (Phase 04)
learningRouter.post(
  '/learning-paths/:pathId/enroll',
  requireAuth,
  validate({ params: z.object({ pathId: objectIdSchema }) }),
  enrollPathHandler,
);
learningRouter.get(
  '/learning/progress',
  requireAuth,
  validate({ query: progressQuerySchema }),
  listProgressHandler,
);
learningRouter.get(
  '/learning-paths/:slug/progress',
  requireAuth,
  validate({ params: slugParamSchema }),
  getPathProgressHandler,
);
learningRouter.put(
  '/topics/:topicId/progress',
  requireAuth,
  validate({
    params: z.object({ topicId: objectIdSchema }),
    body: updateTopicProgressSchema,
  }),
  updateTopicProgressHandler,
);
