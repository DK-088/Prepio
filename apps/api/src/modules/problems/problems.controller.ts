import type { RequestHandler } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  getProblemBySlug,
  getProblemEditorial,
  getSubmissionById,
  listProblems,
  listProblemSubmissions,
  submitSolution,
} from './problems.service.js';

export const listProblemsHandler: RequestHandler = async (req, res, next) => {
  try {
    const { items, meta } = await listProblems(
      req.user!.id,
      req.user!.workspaceId,
      req.query as never,
    );
    sendSuccess(res, items, { meta });
  } catch (error) {
    next(error);
  }
};

export const getProblemBySlugHandler: RequestHandler = async (req, res, next) => {
  try {
    const problem = await getProblemBySlug(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.slug),
    );
    sendSuccess(res, problem);
  } catch (error) {
    next(error);
  }
};

export const getProblemEditorialHandler: RequestHandler = async (req, res, next) => {
  try {
    const editorial = await getProblemEditorial(String(req.params.slug));
    sendSuccess(res, editorial);
  } catch (error) {
    next(error);
  }
};

export const submitSolutionHandler: RequestHandler = async (req, res, next) => {
  try {
    const submission = await submitSolution(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.problemId),
      req.body,
    );
    sendSuccess(res, submission, { statusCode: 201 });
  } catch (error) {
    next(error);
  }
};

export const getSubmissionHandler: RequestHandler = async (req, res, next) => {
  try {
    const submission = await getSubmissionById(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.submissionId),
    );
    sendSuccess(res, submission);
  } catch (error) {
    next(error);
  }
};

export const listProblemSubmissionsHandler: RequestHandler = async (req, res, next) => {
  try {
    const items = await listProblemSubmissions(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.problemId),
    );
    sendSuccess(res, items);
  } catch (error) {
    next(error);
  }
};
