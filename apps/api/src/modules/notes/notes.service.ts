import mongoose from 'mongoose';
import type {
  NotebookDTO,
  NoteDetailDTO,
  NoteSummaryDTO,
  PaginationMeta,
  TipTapDoc,
} from '@preppilot/shared-types';
import type {
  CreateNotebookInput,
  CreateNoteInput,
  NotesQueryInput,
  UpdateNotebookInput,
  UpdateNoteInput,
} from '@preppilot/validation';
import { AppError } from '../../utils/AppError.js';
import { TopicModel } from '../learning/topic.model.js';
import { NotebookModel, type NotebookDoc } from './notebook.model.js';
import { NoteModel, type NoteDoc } from './note.model.js';
import { extractPlainText } from './tipTap.utils.js';

function toNotebookDTO(doc: NotebookDoc, noteCount: number): NotebookDTO {
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description ?? undefined,
    learningPathId: doc.learningPathId?.toString(),
    noteCount,
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function toNoteSummaryDTO(doc: NoteDoc): NoteSummaryDTO {
  const plain = doc.plainText ?? '';
  return {
    id: doc._id.toString(),
    notebookId: doc.notebookId.toString(),
    topicId: doc.topicId?.toString(),
    title: doc.title,
    excerpt: plain.length > 140 ? `${plain.slice(0, 137)}…` : plain,
    tags: [...doc.tags],
    isFavorite: doc.isFavorite,
    version: doc.version,
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function toNoteDetailDTO(doc: NoteDoc): NoteDetailDTO {
  return {
    id: doc._id.toString(),
    notebookId: doc.notebookId.toString(),
    topicId: doc.topicId?.toString(),
    title: doc.title,
    content: doc.content as unknown as TipTapDoc,
    tags: [...doc.tags],
    isFavorite: doc.isFavorite,
    version: doc.version,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

// --- Notebooks ---

export async function listNotebooks(userId: string, workspaceId: string): Promise<NotebookDTO[]> {
  const [notebooks, counts] = await Promise.all([
    NotebookModel.find({ userId, workspaceId }).sort({ updatedAt: -1 }).lean(),
    NoteModel.aggregate<{ _id: string; count: number }>([
      {
        $match: {
          userId: mongoose.Types.ObjectId.createFromHexString(userId),
          workspaceId: mongoose.Types.ObjectId.createFromHexString(workspaceId),
        },
      },
      { $group: { _id: '$notebookId', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  return notebooks.map((nb) =>
    toNotebookDTO(nb as NotebookDoc, countMap.get(nb._id.toString()) ?? 0),
  );
}

export async function createNotebook(
  userId: string,
  workspaceId: string,
  input: CreateNotebookInput,
): Promise<NotebookDTO> {
  const doc = await NotebookModel.create({
    userId,
    workspaceId,
    title: input.title,
    description: input.description,
    learningPathId: input.learningPathId,
  });
  return toNotebookDTO(doc, 0);
}

export async function updateNotebook(
  userId: string,
  workspaceId: string,
  notebookId: string,
  input: UpdateNotebookInput,
): Promise<NotebookDTO> {
  const setFields: Record<string, unknown> = {};
  const unsetFields: Record<string, string> = {};

  if (input.title !== undefined) setFields.title = input.title;
  if (input.description !== undefined) setFields.description = input.description;
  if (input.learningPathId === null) {
    unsetFields.learningPathId = '';
  } else if (input.learningPathId !== undefined) {
    setFields.learningPathId = input.learningPathId;
  }

  const doc = await NotebookModel.findOneAndUpdate(
    { _id: notebookId, userId, workspaceId },
    {
      ...(Object.keys(setFields).length > 0 ? { $set: setFields } : {}),
      ...(Object.keys(unsetFields).length > 0 ? { $unset: unsetFields } : {}),
    },
    { new: true },
  );

  if (!doc) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Notebook not found' });
  }

  const noteCount = await NoteModel.countDocuments({ notebookId: doc._id, userId, workspaceId });
  return toNotebookDTO(doc, noteCount);
}

export async function deleteNotebook(
  userId: string,
  workspaceId: string,
  notebookId: string,
  cascade: boolean,
): Promise<void> {
  const notebook = await NotebookModel.findOne({ _id: notebookId, userId, workspaceId })
    .select('_id')
    .lean();
  if (!notebook) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Notebook not found' });
  }

  const noteCount = await NoteModel.countDocuments({ notebookId: notebook._id, userId, workspaceId });
  if (noteCount > 0 && !cascade) {
    throw new AppError({
      statusCode: 409,
      code: 'CONFLICT',
      message: `Notebook contains ${noteCount} note(s). Confirm deletion to remove all notes inside it.`,
    });
  }

  if (cascade && noteCount > 0) {
    await NoteModel.deleteMany({ notebookId: notebook._id, userId, workspaceId });
  }

  await NotebookModel.deleteOne({ _id: notebook._id, userId, workspaceId });
}

// --- Notes ---

async function assertOwnedNotebook(userId: string, workspaceId: string, notebookId: string) {
  const exists = await NotebookModel.exists({ _id: notebookId, userId, workspaceId });
  if (!exists) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Notebook not found',
    });
  }
}

async function assertPublishedTopic(topicId: string) {
  const exists = await TopicModel.exists({ _id: topicId, status: 'published' });
  if (!exists) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Referenced topic not found',
    });
  }
}

export async function listNotes(
  userId: string,
  workspaceId: string,
  query: NotesQueryInput,
): Promise<{ items: NoteSummaryDTO[]; meta: PaginationMeta }> {
  const filter: Record<string, unknown> = { userId, workspaceId };
  if (query.notebookId) filter.notebookId = query.notebookId;
  if (query.topicId) filter.topicId = query.topicId;
  if (query.tag) filter.tags = query.tag.toLowerCase();
  if (query.isFavorite !== undefined) filter.isFavorite = query.isFavorite;
  if (query.q && query.q.length > 0) {
    const escaped = query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { plainText: { $regex: escaped, $options: 'i' } },
      { tags: { $regex: escaped, $options: 'i' } },
    ];
  }

  const page = query.page ?? 1;
  const limit = query.limit ?? 20;
  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    NoteModel.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
    NoteModel.countDocuments(filter),
  ]);

  return {
    items: docs.map((doc) => toNoteSummaryDTO(doc as NoteDoc)),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function createNote(
  userId: string,
  workspaceId: string,
  input: CreateNoteInput,
): Promise<NoteDetailDTO> {
  await assertOwnedNotebook(userId, workspaceId, input.notebookId);
  if (input.topicId) {
    await assertPublishedTopic(input.topicId);
  }

  const plainText = extractPlainText(input.content);
  const doc = await NoteModel.create({
    userId,
    workspaceId,
    notebookId: input.notebookId,
    topicId: input.topicId,
    title: input.title,
    content: input.content,
    plainText,
    tags: input.tags ?? [],
    isFavorite: input.isFavorite ?? false,
    version: 1,
  });

  return toNoteDetailDTO(doc);
}

export async function getNoteById(
  userId: string,
  workspaceId: string,
  noteId: string,
): Promise<NoteDetailDTO> {
  const doc = await NoteModel.findOne({ _id: noteId, userId, workspaceId }).lean();
  if (!doc) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Note not found' });
  }
  return toNoteDetailDTO(doc as NoteDoc);
}

export async function updateNote(
  userId: string,
  workspaceId: string,
  noteId: string,
  input: UpdateNoteInput,
): Promise<NoteDetailDTO> {
  if (input.notebookId) {
    await assertOwnedNotebook(userId, workspaceId, input.notebookId);
  }
  if (typeof input.topicId === 'string') {
    await assertPublishedTopic(input.topicId);
  }

  const filter: Record<string, unknown> = { _id: noteId, userId, workspaceId };
  if (input.expectedVersion !== undefined) {
    filter.version = input.expectedVersion;
  }

  const setFields: Record<string, unknown> = {};
  const unsetFields: Record<string, string> = {};

  if (input.notebookId !== undefined) setFields.notebookId = input.notebookId;
  if (input.title !== undefined) setFields.title = input.title;
  if (input.content !== undefined) {
    setFields.content = input.content;
    setFields.plainText = extractPlainText(input.content);
  }
  if (input.tags !== undefined) setFields.tags = input.tags;
  if (input.isFavorite !== undefined) setFields.isFavorite = input.isFavorite;
  if (input.topicId === null) {
    unsetFields.topicId = '';
  } else if (input.topicId !== undefined) {
    setFields.topicId = input.topicId;
  }

  const updated = await NoteModel.findOneAndUpdate(
    filter,
    {
      ...(Object.keys(setFields).length > 0 ? { $set: setFields } : {}),
      ...(Object.keys(unsetFields).length > 0 ? { $unset: unsetFields } : {}),
      $inc: { version: 1 },
    },
    { new: true },
  );

  if (!updated) {
    const exists = await NoteModel.findOne({ _id: noteId, userId, workspaceId })
      .select('version updatedAt')
      .lean();
    if (!exists) {
      throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Note not found' });
    }
    throw new AppError({
      statusCode: 409,
      code: 'CONFLICT',
      message: 'This note was updated elsewhere. Reload to get the latest version.',
      details: [{ field: 'expectedVersion', message: `Latest server version is ${exists.version}` }],
    });
  }

  return toNoteDetailDTO(updated);
}

export async function deleteNote(
  userId: string,
  workspaceId: string,
  noteId: string,
): Promise<void> {
  const result = await NoteModel.deleteOne({ _id: noteId, userId, workspaceId });
  if (result.deletedCount === 0) {
    throw new AppError({ statusCode: 404, code: 'NOT_FOUND', message: 'Note not found' });
  }
}
