import { Router } from 'express';
import {
  createMockInterviewSchema,
  idParamSchema,
  interviewQuestionQuerySchema,
  startQuizSchema,
  submitQuizSchema,
  updateMockInterviewSchema,
} from '@preppilot/validation';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  createMockInterview,
  deleteMockInterview,
  getQuizAttempt,
  getQuizResult,
  listInterviewQuestions,
  listMockInterviews,
  revealQuestionAnswer,
  startQuizAttempt,
  submitQuizAttempt,
  updateMockInterview,
} from './interviews.service.js';

export const interviewsRouter = Router();

interviewsRouter.get(
  '/interview-questions',
  requireAuth,
  validate({ query: interviewQuestionQuerySchema }),
  async (req, res, next) => {
    try {
      const items = await listInterviewQuestions(req.query as never);
      sendSuccess(res, items);
    } catch (error) {
      next(error);
    }
  },
);

interviewsRouter.get(
  '/interview-questions/:id/answer',
  requireAuth,
  validate({ params: idParamSchema }),
  async (req, res, next) => {
    try {
      const answer = await revealQuestionAnswer(String(req.params.id));
      sendSuccess(res, answer);
    } catch (error) {
      next(error);
    }
  },
);

interviewsRouter.post(
  '/quiz-attempts',
  requireAuth,
  validate({ body: startQuizSchema }),
  async (req, res, next) => {
    try {
      const attempt = await startQuizAttempt(req.user!.id, req.user!.workspaceId, req.body);
      sendSuccess(res, attempt, { statusCode: 201, message: 'Quiz started' });
    } catch (error) {
      next(error);
    }
  },
);

interviewsRouter.get(
  '/quiz-attempts/:id',
  requireAuth,
  validate({ params: idParamSchema }),
  async (req, res, next) => {
    try {
      const attempt = await getQuizAttempt(
        req.user!.id,
        req.user!.workspaceId,
        String(req.params.id),
      );
      sendSuccess(res, attempt);
    } catch (error) {
      next(error);
    }
  },
);

interviewsRouter.post(
  '/quiz-attempts/:id/submit',
  requireAuth,
  validate({ params: idParamSchema, body: submitQuizSchema }),
  async (req, res, next) => {
    try {
      const result = await submitQuizAttempt(
        req.user!.id,
        req.user!.workspaceId,
        String(req.params.id),
        req.body.responses,
      );
      sendSuccess(res, result, { message: 'Quiz graded' });
    } catch (error) {
      next(error);
    }
  },
);

interviewsRouter.get(
  '/quiz-attempts/:id/result',
  requireAuth,
  validate({ params: idParamSchema }),
  async (req, res, next) => {
    try {
      const result = await getQuizResult(
        req.user!.id,
        req.user!.workspaceId,
        String(req.params.id),
      );
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  },
);

interviewsRouter.get('/mock-interviews', requireAuth, async (req, res, next) => {
  try {
    const items = await listMockInterviews(req.user!.id, req.user!.workspaceId);
    sendSuccess(res, items);
  } catch (error) {
    next(error);
  }
});

interviewsRouter.post(
  '/mock-interviews',
  requireAuth,
  validate({ body: createMockInterviewSchema }),
  async (req, res, next) => {
    try {
      const created = await createMockInterview(req.user!.id, req.user!.workspaceId, req.body);
      sendSuccess(res, created, { statusCode: 201, message: 'Mock interview logged' });
    } catch (error) {
      next(error);
    }
  },
);

interviewsRouter.patch(
  '/mock-interviews/:id',
  requireAuth,
  validate({ params: idParamSchema, body: updateMockInterviewSchema }),
  async (req, res, next) => {
    try {
      const updated = await updateMockInterview(
        req.user!.id,
        req.user!.workspaceId,
        String(req.params.id),
        req.body,
      );
      sendSuccess(res, updated, { message: 'Mock interview updated' });
    } catch (error) {
      next(error);
    }
  },
);

interviewsRouter.delete(
  '/mock-interviews/:id',
  requireAuth,
  validate({ params: idParamSchema }),
  async (req, res, next) => {
    try {
      await deleteMockInterview(req.user!.id, req.user!.workspaceId, String(req.params.id));
      sendSuccess(res, { deleted: true }, { message: 'Mock interview deleted' });
    } catch (error) {
      next(error);
    }
  },
);
