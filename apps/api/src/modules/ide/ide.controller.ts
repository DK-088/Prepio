import type { RequestHandler } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  createSnippet,
  deleteSnippet,
  executeCustomCode,
  getCodeRunById,
  listSnippets,
  updateSnippet,
} from './ide.service.js';

export const runCodeHandler: RequestHandler = async (req, res, next) => {
  try {
    const run = await executeCustomCode(req.user!.id, req.user!.workspaceId, req.body);
    const statusCode = run.status === 'queued' || run.status === 'processing' ? 202 : 200;
    sendSuccess(res, run, { statusCode });
  } catch (error) {
    next(error);
  }
};

export const getCodeRunHandler: RequestHandler = async (req, res, next) => {
  try {
    const run = await getCodeRunById(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.runId),
    );
    sendSuccess(res, run);
  } catch (error) {
    next(error);
  }
};

export const listSnippetsHandler: RequestHandler = async (req, res, next) => {
  try {
    const { items, meta } = await listSnippets(
      req.user!.id,
      req.user!.workspaceId,
      req.query as never,
    );
    sendSuccess(res, items, { meta });
  } catch (error) {
    next(error);
  }
};

export const createSnippetHandler: RequestHandler = async (req, res, next) => {
  try {
    const created = await createSnippet(req.user!.id, req.user!.workspaceId, req.body);
    sendSuccess(res, created, { statusCode: 201, message: 'Snippet saved' });
  } catch (error) {
    next(error);
  }
};

export const updateSnippetHandler: RequestHandler = async (req, res, next) => {
  try {
    const updated = await updateSnippet(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.id),
      req.body,
    );
    sendSuccess(res, updated, { message: 'Snippet updated' });
  } catch (error) {
    next(error);
  }
};

export const deleteSnippetHandler: RequestHandler = async (req, res, next) => {
  try {
    await deleteSnippet(req.user!.id, req.user!.workspaceId, String(req.params.id));
    sendSuccess(res, { deleted: true }, { message: 'Snippet deleted' });
  } catch (error) {
    next(error);
  }
};
