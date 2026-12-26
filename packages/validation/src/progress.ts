import { z } from 'zod';
import { objectIdSchema } from './common.js';

export const topicProgressStatusSchema = z.enum(['not_started', 'in_progress', 'completed']);

// Strict object rejects client-supplied completionPercentage, status, userId, workspaceId
export const updateTopicProgressSchema = z
  .object({
    activities: z
      .object({
        concept: z.boolean().optional(),
        examples: z.boolean().optional(),
        coding: z.boolean().optional(),
        problems: z.boolean().optional(),
        notes: z.boolean().optional(),
        revision: z.boolean().optional(),
      })
      .strict()
      .refine((obj) => Object.keys(obj).length > 0, {
        message: 'At least one activity field is required',
      }),
  })
  .strict();

export type UpdateTopicProgressInput = z.infer<typeof updateTopicProgressSchema>;

export const progressQuerySchema = z.object({
  learningPathId: objectIdSchema.optional(),
  status: topicProgressStatusSchema.optional(),
});

export type ProgressQueryInput = z.infer<typeof progressQuerySchema>;
