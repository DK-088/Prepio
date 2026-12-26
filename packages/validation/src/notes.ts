import { z } from 'zod';
import { objectIdSchema, paginationQuerySchema } from './common.js';

export const MAX_NOTE_CONTENT_BYTES = 512 * 1024; // 512 KB

function isSafeLinkHref(href: string): boolean {
  try {
    const parsed = new URL(href);
    return (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

function validateNodeLinks(node: unknown, depth = 0): boolean {
  if (depth > 40 || typeof node !== 'object' || node === null) return depth <= 40;
  const obj = node as Record<string, unknown>;

  if (Array.isArray(obj.marks)) {
    for (const mark of obj.marks) {
      if (typeof mark === 'object' && mark !== null) {
        const m = mark as Record<string, unknown>;
        if (m.type === 'link' && typeof m.attrs === 'object' && m.attrs !== null) {
          const href = (m.attrs as Record<string, unknown>).href;
          if (typeof href === 'string' && href.trim() !== '' && !isSafeLinkHref(href)) {
            return false;
          }
        }
      }
    }
  }

  if (Array.isArray(obj.content)) {
    for (const child of obj.content) {
      if (!validateNodeLinks(child, depth + 1)) return false;
    }
  }

  return true;
}

export const tipTapDocSchema = z
  .object({
    type: z.literal('doc'),
    content: z.array(z.record(z.unknown())).optional(),
  })
  .passthrough()
  .refine(
    (doc) => {
      try {
        return new TextEncoder().encode(JSON.stringify(doc)).length <= MAX_NOTE_CONTENT_BYTES;
      } catch {
        return false;
      }
    },
    { message: 'Note content exceeds the 512 KB size limit' },
  )
  .refine((doc) => validateNodeLinks(doc), {
    message: 'Note contains an unsafe link protocol (only http, https, and mailto are allowed)',
  });

export const createNotebookSchema = z.object({
  title: z.string().trim().min(1, 'Notebook title is required').max(120),
  description: z.string().trim().max(500).optional(),
  learningPathId: objectIdSchema.optional(),
});

export type CreateNotebookInput = z.infer<typeof createNotebookSchema>;

export const updateNotebookSchema = z
  .object({
    title: z.string().trim().min(1).max(120).optional(),
    description: z.string().trim().max(500).optional(),
    learningPathId: objectIdSchema.nullable().optional(),
  })
  .strict();

export type UpdateNotebookInput = z.infer<typeof updateNotebookSchema>;

export const noteTagsSchema = z
  .array(z.string().trim().min(1).max(32))
  .max(15)
  .transform((tags) => Array.from(new Set(tags.map((t) => t.toLowerCase()))));

export const createNoteSchema = z.object({
  notebookId: objectIdSchema,
  topicId: objectIdSchema.optional(),
  title: z.string().trim().min(1, 'Note title is required').max(200),
  content: tipTapDocSchema.default({ type: 'doc', content: [{ type: 'paragraph' }] }),
  tags: noteTagsSchema.default([]),
  isFavorite: z.boolean().default(false),
});

export type CreateNoteInput = z.infer<typeof createNoteSchema>;

export const updateNoteSchema = z
  .object({
    notebookId: objectIdSchema.optional(),
    topicId: objectIdSchema.nullable().optional(),
    title: z.string().trim().min(1).max(200).optional(),
    content: tipTapDocSchema.optional(),
    tags: noteTagsSchema.optional(),
    isFavorite: z.boolean().optional(),
    expectedVersion: z.number().int().min(1).optional(),
  })
  .strict();

export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;

export const notesQuerySchema = paginationQuerySchema.extend({
  q: z.string().trim().max(120).optional(),
  notebookId: objectIdSchema.optional(),
  topicId: objectIdSchema.optional(),
  tag: z.string().trim().max(32).optional(),
  isFavorite: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export type NotesQueryInput = z.infer<typeof notesQuerySchema>;
