import { z } from 'zod';
import { objectIdSchema, slugSchema } from './common.js';

export const interviewQuestionTypeSchema = z.enum(['technical', 'behavioral', 'mcq', 'coding']);
export const interviewDifficultySchema = z.enum(['easy', 'medium', 'hard']);

export const interviewQuestionQuerySchema = z.object({
  learningPathId: objectIdSchema.optional(),
  topicId: objectIdSchema.optional(),
  questionType: interviewQuestionTypeSchema.optional(),
  difficulty: interviewDifficultySchema.optional(),
});

export const startQuizSchema = z.object({
  title: z.string().trim().min(1).max(120).default('DSA Quick Quiz'),
  difficulty: interviewDifficultySchema.optional(),
  count: z.coerce.number().int().min(1).max(20).default(5),
  timeLimitMinutes: z.coerce.number().int().min(1).max(120).optional(),
});

export const submitQuizSchema = z.object({
  responses: z.array(
    z.object({
      questionId: objectIdSchema,
      selectedOption: z.string().trim().max(10).optional(),
    }),
  ),
});

export const createMockInterviewSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(140),
  interviewType: z.enum(['dsa', 'system_design', 'frontend', 'backend', 'behavioral']),
  scheduledAt: z.string().datetime().optional(),
  durationMinutes: z.coerce.number().int().min(10).max(240).optional(),
  notes: z.string().trim().max(1500).optional(),
});

export const updateMockInterviewSchema = z
  .object({
    title: z.string().trim().min(1).max(140).optional(),
    selfRating: z.coerce.number().int().min(1).max(5).optional(),
    strengths: z.string().trim().max(1000).optional(),
    areasToImprove: z.string().trim().max(1000).optional(),
    notes: z.string().trim().max(1500).optional(),
    status: z.enum(['planned', 'completed', 'cancelled']).optional(),
  })
  .strict();

export const seedInterviewQuestionSchema = z.object({
  learningPathSlug: slugSchema.optional(),
  topicSlug: slugSchema.optional(),
  question: z.string().min(5).max(1000),
  questionType: interviewQuestionTypeSchema,
  difficulty: interviewDifficultySchema,
  answer: z.string().optional(),
  explanation: z.string().optional(),
  options: z
    .array(z.object({ label: z.string().min(1), text: z.string().min(1) }))
    .optional(),
  correctOption: z.string().optional(),
  status: z.enum(['draft', 'published']).default('published'),
});
