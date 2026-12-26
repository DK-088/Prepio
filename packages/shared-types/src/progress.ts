export type EnrollmentStatus = 'active' | 'paused' | 'completed' | 'archived';
export type TopicProgressStatus = 'not_started' | 'in_progress' | 'completed';

export type TopicActivityKey =
  | 'concept'
  | 'examples'
  | 'coding'
  | 'problems'
  | 'notes'
  | 'revision';

export type TopicActivities = Record<TopicActivityKey, boolean>;

export const PROGRESS_ACTIVITY_WEIGHTS: Readonly<Record<TopicActivityKey, number>> = {
  concept: 20,
  examples: 15,
  coding: 20,
  problems: 30,
  notes: 10,
  revision: 5,
};

export interface EnrollmentDTO {
  id: string;
  learningPathId: string;
  status: EnrollmentStatus;
  startedAt: string;
  completedAt?: string;
}

export interface LearningProgressDTO {
  id: string;
  learningPathId: string;
  topicId: string;
  status: TopicProgressStatus;
  activities: TopicActivities;
  completionPercentage: number;
  startedAt?: string;
  completedAt?: string;
  lastStudiedAt?: string;
}

export interface PathProgressSummaryDTO {
  learningPathId: string;
  slug: string;
  enrolled: boolean;
  enrollmentStatus?: EnrollmentStatus;
  totalTopics: number;
  completedTopics: number;
  inProgressTopics: number;
  overallCompletionPercentage: number;
  topicProgress: Record<string, LearningProgressDTO>;
}
