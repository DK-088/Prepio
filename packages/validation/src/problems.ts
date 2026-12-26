import { z } from 'zod';
import { objectIdSchema, paginationQuerySchema, slugSchema } from './common.js';
import { DEFAULT_MAX_SOURCE_BYTES, executionLanguageSchema } from './ide.js';

export const problemDifficultySchema = z.enum(['easy', 'medium', 'hard']);
export const userProblemStatusSchema = z.enum(['todo', 'attempted', 'solved']);

export const problemQuerySchema = paginationQuerySchema.extend({
  topicId: objectIdSchema.optional(),
  learningPathId: objectIdSchema.optional(),
  difficulty: problemDifficultySchema.optional(),
  status: userProblemStatusSchema.optional(),
  q: z.string().trim().max(120).optional(),
});

export type ProblemQueryInput = z.infer<typeof problemQuerySchema>;

export const submitCodeSchema = z.object({
  language: executionLanguageSchema.default('javascript'),
  sourceCode: z
    .string()
    .min(1, 'Source code cannot be empty')
    .refine((val) => new TextEncoder().encode(val).length <= DEFAULT_MAX_SOURCE_BYTES, {
      message: 'Source code exceeds the 32 KB limit',
    }),
});

export type SubmitCodeInput = z.infer<typeof submitCodeSchema>;

export const seedProblemSchema = z.object({
  learningPathSlug: slugSchema,
  topicSlug: slugSchema,
  title: z.string().min(2).max(160),
  slug: slugSchema,
  statement: z.string().min(10).max(5000),
  difficulty: problemDifficultySchema,
  supportedLanguages: z.array(z.string().min(1)).min(1),
  constraints: z.array(z.string().min(1)).default([]),
  examples: z
    .array(
      z.object({
        input: z.string(),
        output: z.string(),
        explanation: z.string().optional(),
      }),
    )
    .min(1),
  hints: z
    .array(
      z.object({
        order: z.number().int().min(1),
        content: z.string().min(1),
      }),
    )
    .default([]),
  starterCode: z
    .array(
      z.object({
        language: z.string().min(1),
        code: z.string().min(1),
      }),
    )
    .min(1),
  editorial: z
    .object({
      explanation: z.string().min(1),
      solutions: z.array(
        z.object({
          language: z.string().min(1),
          code: z.string().min(1),
          timeComplexity: z.string().optional(),
          spaceComplexity: z.string().optional(),
        }),
      ),
    })
    .optional(),
  testCases: z
    .array(
      z.object({
        id: z.string().min(1),
        input: z.string(),
        expectedOutput: z.string(),
        isHidden: z.boolean(),
      }),
    )
    .min(1),
  status: z.enum(['draft', 'published', 'archived']).default('published'),
});
