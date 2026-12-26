import type { RequestHandler } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  enrollInLearningPath,
  getPathProgressSummary,
  listUserProgress,
  updateTopicProgress,
} from './progress.service.js';

export const enrollPathHandler: RequestHandler = async (req, res, next) => {
  try {
    const enrollment = await enrollInLearningPath(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.pathId),
    );
    sendSuccess(res, enrollment, { statusCode: 200, message: 'Enrolled in learning path' });
  } catch (error) {
    next(error);
  }
};

export const listProgressHandler: RequestHandler = async (req, res, next) => {
  try {
    const items = await listUserProgress(req.user!.id, req.user!.workspaceId, req.query);
    sendSuccess(res, items);
  } catch (error) {
    next(error);
  }
};

export const getPathProgressHandler: RequestHandler = async (req, res, next) => {
  try {
    const summary = await getPathProgressSummary(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.slug),
    );
    sendSuccess(res, summary);
  } catch (error) {
    next(error);
  }
};

export const updateTopicProgressHandler: RequestHandler = async (req, res, next) => {
  try {
    const updated = await updateTopicProgress(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.topicId),
      req.body,
    );
    sendSuccess(res, updated, { message: 'Progress updated' });
  } catch (error) {
    next(error);
  }
};
