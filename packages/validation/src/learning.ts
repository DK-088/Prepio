import { z } from 'zod';
import { safeExternalUrlSchema, slugSchema } from './common.js';

export const publicationStatusSchema = z.enum(['draft', 'published', 'archived']);
export const difficultyLevelSchema = z.enum(['beginner', 'intermediate', 'advanced']);
export const pathLevelSchema = z.enum(['beginner', 'intermediate', 'advanced', 'all']);
export const lessonTypeSchema = z.enum(['concept', 'example', 'exercise', 'summary']);

export const lessonContentBlockSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('heading'),
    data: z.object({
      level: z.union([z.literal(2), z.literal(3), z.literal(4)]),
      text: z.string().min(1).max(200),
    }),
  }),
  z.object({
    type: z.literal('paragraph'),
    data: z.object({
      text: z.string().min(1).max(5000),
    }),
  }),
  z.object({
    type: z.literal('bullet_list'),
    data: z.object({
      items: z.array(z.string().min(1).max(1000)).min(1).max(50),
    }),
  }),
  z.object({
    type: z.literal('numbered_list'),
    data: z.object({
      items: z.array(z.string().min(1).max(1000)).min(1).max(50),
    }),
  }),
  z.object({
    type: z.literal('code'),
    data: z.object({
      language: z.string().min(1).max(40),
      title: z.string().max(120).optional(),
      code: z.string().min(1).max(20000),
    }),
  }),
  z.object({
    type: z.literal('image'),
    data: z.object({
      url: safeExternalUrlSchema,
      alt: z.string().min(1).max(300),
      caption: z.string().max(400).optional(),
    }),
  }),
  z.object({
    type: z.literal('diagram'),
    data: z.object({
      title: z.string().max(160).optional(),
      content: z.string().min(1).max(10000),
      caption: z.string().max(400).optional(),
    }),
  }),
  z.object({
    type: z.literal('callout'),
    data: z.object({
      variant: z.enum(['info', 'tip', 'warning']),
      title: z.string().max(160).optional(),
      text: z.string().min(1).max(3000),
    }),
  }),
  z.object({
    type: z.literal('table'),
    data: z.object({
      headers: z.array(z.string().min(1).max(120)).min(1).max(12),
      rows: z.array(z.array(z.string().max(500)).min(1).max(12)).min(1).max(50),
    }),
  }),
  z.object({
    type: z.literal('example'),
    data: z.object({
      title: z.string().min(1).max(200),
      input: z.string().min(1).max(1000),
      output: z.string().min(1).max(1000),
      explanation: z.string().max(3000).optional(),
    }),
  }),
  z.object({
    type: z.literal('complexity'),
    data: z.object({
      time: z.string().min(1).max(200),
      space: z.string().min(1).max(200),
      note: z.string().max(1000).optional(),
    }),
  }),
  z.object({
    type: z.literal('external_resource'),
    data: z.object({
      title: z.string().min(1).max(200),
      url: safeExternalUrlSchema,
      description: z.string().max(500).optional(),
    }),
  }),
]);

export const seedLearningPathSchema = z.object({
  title: z.string().min(2).max(120),
  slug: slugSchema,
  description: z.string().min(5).max(1000),
  icon: z.string().max(60).optional(),
  category: z.string().min(2).max(80),
  level: pathLevelSchema,
  defaultLanguage: z.string().max(40).optional(),
  estimatedHours: z.number().int().positive().max(2000).optional(),
  sequence: z.number().int().min(1),
  status: publicationStatusSchema,
});

export const seedModuleSchema = z.object({
  learningPathSlug: slugSchema,
  title: z.string().min(2).max(150),
  slug: slugSchema,
  description: z.string().max(1000).optional(),
  sequence: z.number().int().min(1),
  status: publicationStatusSchema,
});

export const seedTopicSchema = z.object({
  learningPathSlug: slugSchema,
  moduleSlug: slugSchema,
  title: z.string().min(2).max(150),
  slug: slugSchema,
  summary: z.string().max(1000).optional(),
  difficulty: difficultyLevelSchema,
  sequence: z.number().int().min(1),
  estimatedMinutes: z.number().int().positive().max(1200).optional(),
  prerequisiteTopicSlugs: z.array(slugSchema).default([]),
  learningObjectives: z.array(z.string().min(1).max(300)).default([]),
  status: publicationStatusSchema,
});

export const seedLessonSchema = z.object({
  learningPathSlug: slugSchema,
  topicSlug: slugSchema,
  title: z.string().min(2).max(200),
  slug: slugSchema,
  sequence: z.number().int().min(1),
  lessonType: lessonTypeSchema,
  contentBlocks: z.array(lessonContentBlockSchema).min(1),
  status: publicationStatusSchema,
});

export const slugParamSchema = z.object({
  slug: slugSchema,
});

export const pathTopicSlugParamsSchema = z.object({
  pathSlug: slugSchema,
  topicSlug: slugSchema,
});
