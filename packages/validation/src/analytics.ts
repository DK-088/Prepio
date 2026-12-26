import { z } from 'zod';
import { objectIdSchema } from './common.js';

export const revisionRatingSchema = z.enum(['difficult', 'medium', 'easy', 'very_easy']);
export const revisionStatusSchema = z.enum(['pending', 'completed', 'skipped']);

export const createRevisionTaskSchema = z.object({
  topicId: objectIdSchema.optional(),
  problemId: objectIdSchema.optional(),
  dueAt: z.string().datetime().optional(),
  intervalDays: z.coerce.number().int().min(1).max(180).default(1),
});

export type CreateRevisionTaskInput = z.infer<typeof createRevisionTaskSchema>;

export const completeRevisionTaskSchema = z.object({
  difficultyRating: revisionRatingSchema,
  notes: z.string().trim().max(1000).optional(),
});

export type CompleteRevisionTaskInput = z.infer<typeof completeRevisionTaskSchema>;

export const revisionQuerySchema = z.object({
  status: revisionStatusSchema.optional(),
  bucket: z.enum(['due', 'upcoming', 'all']).optional(),
});

export const analyticsActivityQuerySchema = z.object({
  days: z.coerce.number().int().min(7).max(90).default(7),
});

export const globalSearchQuerySchema = z.object({
  q: z.string().trim().min(1).max(100),
});
