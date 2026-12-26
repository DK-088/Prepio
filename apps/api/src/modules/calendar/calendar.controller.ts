import type { RequestHandler } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  cancelCalendarTask,
  completeCalendarTask,
  createCalendarTask,
  discardStudySession,
  getActiveStudySession,
  getCalendarTaskById,
  listCalendarTasks,
  startStudySession,
  stopStudySession,
  updateCalendarTask,
} from './calendar.service.js';

export const listTasksHandler: RequestHandler = async (req, res, next) => {
  try {
    const items = await listCalendarTasks(req.user!.id, req.user!.workspaceId, req.query as never);
    sendSuccess(res, items);
  } catch (error) {
    next(error);
  }
};

export const createTaskHandler: RequestHandler = async (req, res, next) => {
  try {
    const task = await createCalendarTask(req.user!.id, req.user!.workspaceId, req.body);
    sendSuccess(res, task, { statusCode: 201, message: 'Task scheduled' });
  } catch (error) {
    next(error);
  }
};

export const getTaskHandler: RequestHandler = async (req, res, next) => {
  try {
    const task = await getCalendarTaskById(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.id),
    );
    sendSuccess(res, task);
  } catch (error) {
    next(error);
  }
};

export const updateTaskHandler: RequestHandler = async (req, res, next) => {
  try {
    const task = await updateCalendarTask(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.id),
      req.body,
    );
    sendSuccess(res, task, { message: 'Task updated' });
  } catch (error) {
    next(error);
  }
};

export const completeTaskHandler: RequestHandler = async (req, res, next) => {
  try {
    const task = await completeCalendarTask(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.id),
    );
    sendSuccess(res, task, { message: 'Task completed' });
  } catch (error) {
    next(error);
  }
};

export const cancelTaskHandler: RequestHandler = async (req, res, next) => {
  try {
    const task = await cancelCalendarTask(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.id),
    );
    sendSuccess(res, task, { message: 'Task cancelled' });
  } catch (error) {
    next(error);
  }
};

export const getActiveSessionHandler: RequestHandler = async (req, res, next) => {
  try {
    const session = await getActiveStudySession(req.user!.id, req.user!.workspaceId);
    sendSuccess(res, session);
  } catch (error) {
    next(error);
  }
};

export const startSessionHandler: RequestHandler = async (req, res, next) => {
  try {
    const session = await startStudySession(req.user!.id, req.user!.workspaceId, req.body);
    sendSuccess(res, session, { statusCode: 201, message: 'Study session started' });
  } catch (error) {
    next(error);
  }
};

export const stopSessionHandler: RequestHandler = async (req, res, next) => {
  try {
    const session = await stopStudySession(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.id),
      req.body,
    );
    sendSuccess(res, session, { message: 'Study session stopped' });
  } catch (error) {
    next(error);
  }
};

export const discardSessionHandler: RequestHandler = async (req, res, next) => {
  try {
    const session = await discardStudySession(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.id),
    );
    sendSuccess(res, session, { message: 'Study session discarded' });
  } catch (error) {
    next(error);
  }
};
