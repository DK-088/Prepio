import 'dotenv/config';
import { z } from 'zod';

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    MONGODB_URI: z
      .string()
      .trim()
      .min(1, 'MONGODB_URI is required')
      .refine(
        (value) => value.startsWith('mongodb://') || value.startsWith('mongodb+srv://'),
        'MONGODB_URI must start with mongodb:// or mongodb+srv://',
      ),
    CLIENT_URL: z.string().trim().url('CLIENT_URL must be a valid URL'),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),
    JWT_ACCESS_SECRET: z
      .string()
      .min(32, 'JWT_ACCESS_SECRET must be at least 32 characters long'),
    JWT_REFRESH_SECRET: z
      .string()
      .min(32, 'JWT_REFRESH_SECRET must be at least 32 characters long'),
    ACCESS_TOKEN_TTL: z.string().trim().min(2).default('15m'),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),

    // Isolated code execution provider (Phase 06)
    EXECUTION_PROVIDER: z.enum(['disabled', 'judge0', 'mock']).default('disabled'),
    JUDGE0_BASE_URL: z.string().trim().optional(),
    JUDGE0_API_KEY: z.string().trim().optional(),
    JUDGE0_LANGUAGE_JS_ID: z.coerce.number().int().positive().default(63),
    EXECUTION_TIMEOUT_MS: z.coerce.number().int().min(1000).max(30000).default(10000),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production' && data.EXECUTION_PROVIDER === 'mock') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['EXECUTION_PROVIDER'],
        message: 'EXECUTION_PROVIDER=mock is strictly forbidden in production',
      });
    }
    if (data.EXECUTION_PROVIDER === 'judge0' && !data.JUDGE0_BASE_URL) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['JUDGE0_BASE_URL'],
        message: 'JUDGE0_BASE_URL is required when EXECUTION_PROVIDER=judge0',
      });
    }
  });

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

export function parseEnv(raw: NodeJS.ProcessEnv): AppEnv {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${formatted}`);
  }
  return parsed.data;
}

export function getEnv(): AppEnv {
  if (!cachedEnv) {
    cachedEnv = parseEnv(process.env);
  }
  return cachedEnv;
}
