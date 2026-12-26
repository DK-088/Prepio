import { z } from 'zod';
import { objectIdSchema } from './common.js';

export const calendarTaskTypeSchema = z.enum([
  'learn',
  'read',
  'coding',
  'notes',
  'revision',
  'mock_interview',
  'custom',
]);
export const calendarTaskPrioritySchema = z.enum(['low', 'medium', 'high']);
export const calendarTaskStatusSchema = z.enum([
  'pending',
  'in_progress',
  'completed',
  'cancelled',
]);

const isoDateString = z.string().datetime({ message: 'Must be a valid ISO-8601 date string' });

export const createCalendarTaskSchema = z
  .object({
    title: z.string().trim().min(1, 'Task title is required').max(160),
    description: z.string().trim().max(1000).optional(),
    taskType: calendarTaskTypeSchema.default('learn'),
    learningPathId: objectIdSchema.optional(),
    topicId: objectIdSchema.optional(),
    problemId: objectIdSchema.optional(),
    scheduledStart: isoDateString,
    scheduledEnd: isoDateString.optional(),
    estimatedMinutes: z.coerce.number().int().min(5).max(720).default(45),
    priority: calendarTaskPrioritySchema.default('medium'),
    clientRequestId: z.string().trim().min(1).max(120).optional(),
  })
  .refine(
    (data) => {
      if (!data.scheduledEnd) return true;
      return new Date(data.scheduledEnd).getTime() > new Date(data.scheduledStart).getTime();
    },
    {
      message: 'End time must be after start time',
      path: ['scheduledEnd'],
    },
  );

export type CreateCalendarTaskInput = z.infer<typeof createCalendarTaskSchema>;

export const updateCalendarTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(160).optional(),
    description: z.string().trim().max(1000).optional(),
    taskType: calendarTaskTypeSchema.optional(),
    scheduledStart: isoDateString.optional(),
    scheduledEnd: isoDateString.nullable().optional(),
    estimatedMinutes: z.coerce.number().int().min(5).max(720).optional(),
    priority: calendarTaskPrioritySchema.optional(),
    status: z.enum(['pending', 'in_progress']).optional(),
  })
  .strict();

export type UpdateCalendarTaskInput = z.infer<typeof updateCalendarTaskSchema>;

export const calendarTaskQuerySchema = z.object({
  start: isoDateString.optional(),
  end: isoDateString.optional(),
  learningPathId: objectIdSchema.optional(),
  topicId: objectIdSchema.optional(),
  taskType: calendarTaskTypeSchema.optional(),
  status: calendarTaskStatusSchema.optional(),
  overdue: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export type CalendarTaskQueryInput = z.infer<typeof calendarTaskQuerySchema>;

export const startStudySessionSchema = z.object({
  learningPathId: objectIdSchema.optional(),
  topicId: objectIdSchema.optional(),
  calendarTaskId: objectIdSchema.optional(),
  notes: z.string().trim().max(1000).optional(),
});

export type StartStudySessionInput = z.infer<typeof startStudySessionSchema>;

export const stopStudySessionSchema = z.object({
  notes: z.string().trim().max(1000).optional(),
});

export type StopStudySessionInput = z.infer<typeof stopStudySessionSchema>;
