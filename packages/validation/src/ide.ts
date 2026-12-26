import { z } from 'zod';
import { objectIdSchema, paginationQuerySchema } from './common.js';

export const DEFAULT_MAX_SOURCE_BYTES = 32 * 1024; // 32 KB
export const DEFAULT_MAX_STDIN_BYTES = 16 * 1024; // 16 KB

export const executionLanguageSchema = z.enum(['javascript']);

function byteLength(value: string): number {
  return new TextEncoder().encode(value).length;
}

export const runCodeSchema = z.object({
  language: executionLanguageSchema.default('javascript'),
  sourceCode: z
    .string()
    .min(1, 'Source code cannot be empty')
    .refine((val) => byteLength(val) <= DEFAULT_MAX_SOURCE_BYTES, {
      message: 'Source code exceeds the 32 KB limit',
    }),
  stdin: z
    .string()
    .refine((val) => byteLength(val) <= DEFAULT_MAX_STDIN_BYTES, {
      message: 'Standard input exceeds the 16 KB limit',
    })
    .optional(),
});

export type RunCodeInput = z.infer<typeof runCodeSchema>;

export const createSnippetSchema = z.object({
  title: z.string().trim().min(1, 'Snippet title is required').max(120),
  language: executionLanguageSchema.default('javascript'),
  sourceCode: z
    .string()
    .min(1, 'Source code cannot be empty')
    .refine((val) => byteLength(val) <= DEFAULT_MAX_SOURCE_BYTES, {
      message: 'Source code exceeds the 32 KB limit',
    }),
  topicId: objectIdSchema.optional(),
  problemId: objectIdSchema.optional(),
});

export type CreateSnippetInput = z.infer<typeof createSnippetSchema>;

export const updateSnippetSchema = z
  .object({
    title: z.string().trim().min(1).max(120).optional(),
    sourceCode: z
      .string()
      .min(1)
      .refine((val) => byteLength(val) <= DEFAULT_MAX_SOURCE_BYTES, {
        message: 'Source code exceeds the 32 KB limit',
      })
      .optional(),
    topicId: objectIdSchema.nullable().optional(),
  })
  .strict();

export type UpdateSnippetInput = z.infer<typeof updateSnippetSchema>;

export const snippetsQuerySchema = paginationQuerySchema.extend({
  topicId: objectIdSchema.optional(),
  language: executionLanguageSchema.optional(),
});

export type SnippetsQueryInput = z.infer<typeof snippetsQuerySchema>;
