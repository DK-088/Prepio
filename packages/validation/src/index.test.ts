import { describe, expect, it } from 'vitest';
import {
  objectIdSchema,
  paginationQuerySchema,
  safeExternalUrlSchema,
  slugSchema,
} from './index.js';

describe('@preppilot/validation', () => {
  it('accepts valid ObjectIds and rejects invalid ones', () => {
    expect(objectIdSchema.safeParse('507f1f77bcf86cd799439011').success).toBe(true);
    expect(objectIdSchema.safeParse('not-an-id').success).toBe(false);
    expect(objectIdSchema.safeParse('507f1f77bcf86cd79943901').success).toBe(false);
  });

  it('validates lowercase hyphenated slugs', () => {
    expect(slugSchema.safeParse('two-pointers').success).toBe(true);
    expect(slugSchema.safeParse('arrays').success).toBe(true);
    expect(slugSchema.safeParse('Two_Pointers').success).toBe(false);
    expect(slugSchema.safeParse('-leading-dash').success).toBe(false);
  });

  it('coerces and bounds pagination query params', () => {
    expect(paginationQuerySchema.parse({})).toEqual({ page: 1, limit: 20 });
    expect(paginationQuerySchema.parse({ page: '3', limit: '50' })).toEqual({
      page: 3,
      limit: 50,
    });
    expect(paginationQuerySchema.safeParse({ page: 0 }).success).toBe(false);
    expect(paginationQuerySchema.safeParse({ limit: 500 }).success).toBe(false);
  });

  it('allows only http, https, and mailto URLs', () => {
    expect(safeExternalUrlSchema.safeParse('https://example.com/dsa').success).toBe(true);
    expect(safeExternalUrlSchema.safeParse('mailto:test@example.com').success).toBe(true);
    expect(safeExternalUrlSchema.safeParse('javascript:alert(1)').success).toBe(false);
    expect(safeExternalUrlSchema.safeParse('data:text/html,<script>').success).toBe(false);
  });
});
