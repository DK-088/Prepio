export type RevisionStatus = 'pending' | 'completed' | 'skipped';
export type RevisionRating = 'difficult' | 'medium' | 'easy' | 'very_easy';

export interface RevisionTaskDTO {
  id: string;
  topicId?: string;
  topicTitle?: string;
  topicSlug?: string;
  pathSlug?: string;
  problemId?: string;
  problemTitle?: string;
  dueAt: string;
  status: RevisionStatus;
  intervalDays: number;
  repetitionCount: number;
  isOverdue: boolean;
}

export interface DailyActivityPoint {
  date: string;
  label: string;
  studyMinutes: number;
  completedTasks: number;
  acceptedSubmissions: number;
}

export interface DashboardSummaryDTO {
  activeLearningPaths: number;
  topicsCompleted: number;
  topicsInProgress: number;
  problemsSolved: number;
  pendingTasksToday: number;
  overdueTasks: number;
  revisionTasksDue: number;
  studyMinutesToday: number;
  studyMinutesThisWeek: number;
  currentStreak: number;
  weeklyActivity: DailyActivityPoint[];
  todayTasks: Array<{
    id: string;
    title: string;
    taskType: string;
    priority: string;
    status: string;
    scheduledStart: string;
    estimatedMinutes: number;
  }>;
  upcomingRevisions: RevisionTaskDTO[];
  continueLearning?: {
    pathTitle: string;
    pathSlug: string;
    topicTitle: string;
    topicSlug: string;
    completionPercentage: number;
  };
}

export interface PathAnalyticsDTO {
  learningPathId: string;
  title: string;
  slug: string;
  totalTopics: number;
  completedTopics: number;
  inProgressTopics: number;
  completionPercentage: number;
}

export interface AnalyticsOverviewDTO {
  problemsSolved: number;
  difficultyBreakdown: { easy: number; medium: number; hard: number };
  totalStudyMinutes: number;
  currentStreak: number;
  completedTopics: number;
  completedRevisions: number;
  paths: PathAnalyticsDTO[];
}

export interface GlobalSearchResultDTO {
  paths: Array<{ id: string; title: string; slug: string }>;
  topics: Array<{ id: string; title: string; slug: string; pathSlug: string }>;
  problems: Array<{ id: string; title: string; slug: string; difficulty: string }>;
  notes: Array<{ id: string; title: string }>;
}
