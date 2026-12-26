import { Router } from 'express';
import {
  objectIdSchema,
  problemQuerySchema,
  slugParamSchema,
  submitCodeSchema,
  z,
} from '@preppilot/validation';
import { requireAuth } from '../../middleware/auth.js';
import { codeExecutionRateLimiter } from '../../middleware/rateLimit.js';
import { validate } from '../../middleware/validate.js';
import {
  getProblemBySlugHandler,
  getProblemEditorialHandler,
  getSubmissionHandler,
  listProblemsHandler,
  listProblemSubmissionsHandler,
  submitSolutionHandler,
} from './problems.controller.js';

export const problemsRouter = Router();

problemsRouter.get(
  '/problems',
  requireAuth,
  validate({ query: problemQuerySchema }),
  listProblemsHandler,
);
problemsRouter.get(
  '/problems/:slug',
  requireAuth,
  validate({ params: slugParamSchema }),
  getProblemBySlugHandler,
);
problemsRouter.get(
  '/problems/:slug/editorial',
  requireAuth,
  validate({ params: slugParamSchema }),
  getProblemEditorialHandler,
);
problemsRouter.post(
  '/problems/:problemId/submit',
  requireAuth,
  codeExecutionRateLimiter,
  validate({
    params: z.object({ problemId: objectIdSchema }),
    body: submitCodeSchema,
  }),
  submitSolutionHandler,
);
problemsRouter.get(
  '/problems/:problemId/submissions',
  requireAuth,
  validate({ params: z.object({ problemId: objectIdSchema }) }),
  listProblemSubmissionsHandler,
);
problemsRouter.get(
  '/submissions/:submissionId',
  requireAuth,
  validate({ params: z.object({ submissionId: objectIdSchema }) }),
  getSubmissionHandler,
);
