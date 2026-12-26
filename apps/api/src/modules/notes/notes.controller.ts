import type { RequestHandler } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  createNotebook,
  createNote,
  deleteNotebook,
  deleteNote,
  getNoteById,
  listNotebooks,
  listNotes,
  updateNotebook,
  updateNote,
} from './notes.service.js';

export const listNotebooksHandler: RequestHandler = async (req, res, next) => {
  try {
    const items = await listNotebooks(req.user!.id, req.user!.workspaceId);
    sendSuccess(res, items);
  } catch (error) {
    next(error);
  }
};

export const createNotebookHandler: RequestHandler = async (req, res, next) => {
  try {
    const created = await createNotebook(req.user!.id, req.user!.workspaceId, req.body);
    sendSuccess(res, created, { statusCode: 201, message: 'Notebook created' });
  } catch (error) {
    next(error);
  }
};

export const updateNotebookHandler: RequestHandler = async (req, res, next) => {
  try {
    const updated = await updateNotebook(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.id),
      req.body,
    );
    sendSuccess(res, updated, { message: 'Notebook updated' });
  } catch (error) {
    next(error);
  }
};

export const deleteNotebookHandler: RequestHandler = async (req, res, next) => {
  try {
    const cascade = req.query.cascade === 'true';
    await deleteNotebook(req.user!.id, req.user!.workspaceId, String(req.params.id), cascade);
    sendSuccess(res, { deleted: true }, { message: 'Notebook deleted' });
  } catch (error) {
    next(error);
  }
};

export const listNotesHandler: RequestHandler = async (req, res, next) => {
  try {
    const { items, meta } = await listNotes(
      req.user!.id,
      req.user!.workspaceId,
      req.query as never,
    );
    sendSuccess(res, items, { meta });
  } catch (error) {
    next(error);
  }
};

export const createNoteHandler: RequestHandler = async (req, res, next) => {
  try {
    const created = await createNote(req.user!.id, req.user!.workspaceId, req.body);
    sendSuccess(res, created, { statusCode: 201, message: 'Note created' });
  } catch (error) {
    next(error);
  }
};

export const getNoteHandler: RequestHandler = async (req, res, next) => {
  try {
    const note = await getNoteById(req.user!.id, req.user!.workspaceId, String(req.params.id));
    sendSuccess(res, note);
  } catch (error) {
    next(error);
  }
};

export const updateNoteHandler: RequestHandler = async (req, res, next) => {
  try {
    const updated = await updateNote(
      req.user!.id,
      req.user!.workspaceId,
      String(req.params.id),
      req.body,
    );
    sendSuccess(res, updated, { message: 'Note saved' });
  } catch (error) {
    next(error);
  }
};

export const deleteNoteHandler: RequestHandler = async (req, res, next) => {
  try {
    await deleteNote(req.user!.id, req.user!.workspaceId, String(req.params.id));
    sendSuccess(res, { deleted: true }, { message: 'Note deleted' });
  } catch (error) {
    next(error);
  }
};
