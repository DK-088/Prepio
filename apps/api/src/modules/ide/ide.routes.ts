import { Router } from 'express';
import {
  createSnippetSchema,
  idParamSchema,
  objectIdSchema,
  runCodeSchema,
  snippetsQuerySchema,
  updateSnippetSchema,
  z,
} from '@preppilot/validation';
import { requireAuth } from '../../middleware/auth.js';
import { codeExecutionRateLimiter } from '../../middleware/rateLimit.js';
import { validate } from '../../middleware/validate.js';
import {
  createSnippetHandler,
  deleteSnippetHandler,
  getCodeRunHandler,
  listSnippetsHandler,
  runCodeHandler,
  updateSnippetHandler,
} from './ide.controller.js';

export const ideRouter = Router();

ideRouter.post(
  '/code/run',
  requireAuth,
  codeExecutionRateLimiter,
  validate({ body: runCodeSchema }),
  runCodeHandler,
);
ideRouter.get(
  '/code/runs/:runId',
  requireAuth,
  validate({ params: z.object({ runId: objectIdSchema }) }),
  getCodeRunHandler,
);

ideRouter.get(
  '/code-snippets',
  requireAuth,
  validate({ query: snippetsQuerySchema }),
  listSnippetsHandler,
);
ideRouter.post(
  '/code-snippets',
  requireAuth,
  validate({ body: createSnippetSchema }),
  createSnippetHandler,
);
ideRouter.patch(
  '/code-snippets/:id',
  requireAuth,
  validate({ params: idParamSchema, body: updateSnippetSchema }),
  updateSnippetHandler,
);
ideRouter.delete(
  '/code-snippets/:id',
  requireAuth,
  validate({ params: idParamSchema }),
  deleteSnippetHandler,
);
