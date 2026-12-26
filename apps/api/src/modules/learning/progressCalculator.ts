import {
  PROGRESS_ACTIVITY_WEIGHTS,
  type TopicActivities,
  type TopicActivityKey,
  type TopicProgressStatus,
} from '@preppilot/shared-types';

const ACTIVITY_KEYS = Object.keys(PROGRESS_ACTIVITY_WEIGHTS) as TopicActivityKey[];

export function calculateTopicProgress(activities: TopicActivities): {
  completionPercentage: number;
  status: TopicProgressStatus;
} {
  let percentage = 0;
  for (const key of ACTIVITY_KEYS) {
    if (activities[key]) {
      percentage += PROGRESS_ACTIVITY_WEIGHTS[key];
    }
  }

  const clamped = Math.min(100, Math.max(0, percentage));
  let status: TopicProgressStatus = 'not_started';
  if (clamped >= 100) {
    status = 'completed';
  } else if (clamped > 0) {
    status = 'in_progress';
  }

  return { completionPercentage: clamped, status };
}

export function mergeActivities(
  current: Partial<TopicActivities> | undefined,
  patch: Partial<TopicActivities>,
): TopicActivities {
  return {
    concept: patch.concept ?? current?.concept ?? false,
    examples: patch.examples ?? current?.examples ?? false,
    coding: patch.coding ?? current?.coding ?? false,
    problems: patch.problems ?? current?.problems ?? false,
    notes: patch.notes ?? current?.notes ?? false,
    revision: patch.revision ?? current?.revision ?? false,
  };
}
