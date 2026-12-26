import { Router } from 'express';
import {
  createNotebookSchema,
  createNoteSchema,
  idParamSchema,
  notesQuerySchema,
  updateNotebookSchema,
  updateNoteSchema,
} from '@preppilot/validation';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  createNotebookHandler,
  createNoteHandler,
  deleteNotebookHandler,
  deleteNoteHandler,
  getNoteHandler,
  listNotebooksHandler,
  listNotesHandler,
  updateNotebookHandler,
  updateNoteHandler,
} from './notes.controller.js';

export const notesRouter = Router();

// Attach requireAuth per route so unknown /api/v1/* paths fall through to 404
notesRouter.get('/notebooks', requireAuth, listNotebooksHandler);
notesRouter.post(
  '/notebooks',
  requireAuth,
  validate({ body: createNotebookSchema }),
  createNotebookHandler,
);
notesRouter.patch(
  '/notebooks/:id',
  requireAuth,
  validate({ params: idParamSchema, body: updateNotebookSchema }),
  updateNotebookHandler,
);
notesRouter.delete(
  '/notebooks/:id',
  requireAuth,
  validate({ params: idParamSchema }),
  deleteNotebookHandler,
);

notesRouter.get('/notes', requireAuth, validate({ query: notesQuerySchema }), listNotesHandler);
notesRouter.post('/notes', requireAuth, validate({ body: createNoteSchema }), createNoteHandler);
notesRouter.get('/notes/:id', requireAuth, validate({ params: idParamSchema }), getNoteHandler);
notesRouter.patch(
  '/notes/:id',
  requireAuth,
  validate({ params: idParamSchema, body: updateNoteSchema }),
  updateNoteHandler,
);
notesRouter.delete(
  '/notes/:id',
  requireAuth,
  validate({ params: idParamSchema }),
  deleteNoteHandler,
);
