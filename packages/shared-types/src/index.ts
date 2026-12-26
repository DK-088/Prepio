export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'AUTHENTICATION_REQUIRED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'EXECUTION_PROVIDER_ERROR'
  | 'INTERNAL_SERVER_ERROR';

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<TData, TMeta = Record<string, unknown>> {
  success: true;
  data: TData;
  message?: string;
  meta?: TMeta;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: ApiErrorDetail[];
  };
}

export type ApiResponse<TData, TMeta = Record<string, unknown>> =
  | ApiSuccessResponse<TData, TMeta>
  | ApiErrorResponse;

export interface HealthStatusDTO {
  status: 'ok';
  service: string;
  version: string;
  uptimeSeconds: number;
  timestamp: string;
}

export interface ReadinessStatusDTO {
  status: 'ready' | 'not_ready';
  service: string;
  database: 'connected' | 'connecting' | 'disconnecting' | 'disconnected';
  timestamp: string;
}

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedThemeMode = 'light' | 'dark';

export const COLOR_PALETTE_IDS = [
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
] as const;

export type ColorPaletteId = (typeof COLOR_PALETTE_IDS)[number];

export * from './auth.js';
export * from './learning.js';
export * from './progress.js';
export * from './notes.js';
export * from './ide.js';
export * from './problems.js';
export * from './calendar.js';
export * from './analytics.js';
export * from './interviews.js';
