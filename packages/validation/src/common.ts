import { z } from 'zod';

export const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const objectIdSchema = z
  .string()
  .trim()
  .regex(OBJECT_ID_REGEX, 'Must be a valid 24-character ObjectId');

export const slugSchema = z
  .string()
  .trim()
  .min(1, 'Slug is required')
  .max(120, 'Slug is too long')
  .regex(SLUG_REGEX, 'Slug must be lowercase alphanumeric words separated by hyphens');

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export const idParamSchema = z.object({
  id: objectIdSchema,
});

export const safeExternalUrlSchema = z
  .string()
  .trim()
  .url('Must be a valid URL')
  .refine((value) => {
    try {
      const parsed = new URL(value);
      return (
        parsed.protocol === 'https:' ||
        parsed.protocol === 'http:' ||
        parsed.protocol === 'mailto:'
      );
    } catch {
      return false;
    }
  }, 'URL protocol must be http, https, or mailto');
