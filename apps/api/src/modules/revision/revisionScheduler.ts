import type { RevisionRating } from '@preppilot/shared-types';

const BASE_INTERVALS: Record<RevisionRating, number> = {
  difficult: 1,
  medium: 3,
  easy: 7,
  very_easy: 14,
};

const MAX_INTERVAL_DAYS = 60;

export function calculateNextRevisionInterval(
  rating: RevisionRating,
  currentIntervalDays: number,
  repetitionCount: number,
): number {
  const base = BASE_INTERVALS[rating];

  if (rating === 'difficult') return 1;
  if (rating === 'medium') return Math.min(MAX_INTERVAL_DAYS, Math.max(base, currentIntervalDays));

  // Progressive extension for repeated easy/very_easy reviews
  if (repetitionCount >= 1 && (rating === 'easy' || rating === 'very_easy')) {
    const multiplier = rating === 'very_easy' ? 2.1 : 1.75;
    const extended = Math.round(Math.max(base, currentIntervalDays) * multiplier);
    return Math.min(MAX_INTERVAL_DAYS, extended);
  }

  return Math.min(MAX_INTERVAL_DAYS, base);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}
