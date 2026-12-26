import { z } from 'zod';
import { safeExternalUrlSchema } from './common.js';

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Please enter a valid email address')
  .max(254, 'Email is too long');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password is too long');

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must be 80 characters or fewer'),
  email: emailSchema,
  password: passwordSchema,
  timezone: z.string().trim().min(1).max(64).default('Asia/Kolkata'),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required').max(128, 'Password is too long'),
});

export type LoginInput = z.infer<typeof loginSchema>;

const timeHhMmRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    displayName: z.string().trim().min(1).max(80).optional(),
    avatarUrl: safeExternalUrlSchema.optional().or(z.literal('')),
    timezone: z.string().trim().min(1).max(64).optional(),
  })
  .strict();

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const colorPaletteSchema = z.enum([
  'forest-green',
  'midnight-blue',
  'royal-purple',
  'ocean-teal',
  'slate-blue',
  'burgundy-rose',
  'indigo-electric',
  'charcoal-lime',
  'deep-navy-orange',
  'graphite-cyan',
  'coffee-gold',
  'deep-violet-pink',
  'emerald-mint',
]);

export const updateSettingsSchema = z
  .object({
    theme: z.enum(['light', 'dark', 'system']).optional(),
    colorPalette: colorPaletteSchema.optional(),
    dailyStudyGoalMinutes: z.number().int().min(10).max(720).optional(),
    preferredStudyDays: z.array(z.number().int().min(0).max(6)).max(7).optional(),
    preferredStudyStart: z
      .string()
      .regex(timeHhMmRegex, 'Time must be in HH:MM format')
      .optional(),
    preferredStudyEnd: z
      .string()
      .regex(timeHhMmRegex, 'Time must be in HH:MM format')
      .optional(),
  })
  .strict();

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
