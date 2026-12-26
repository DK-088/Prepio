export type CalendarTaskType =
  | 'learn'
  | 'read'
  | 'coding'
  | 'notes'
  | 'revision'
  | 'mock_interview'
  | 'custom';

export type CalendarTaskPriority = 'low' | 'medium' | 'high';
export type CalendarTaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';
export type StudySessionStatus = 'active' | 'completed' | 'discarded';

export interface CalendarTaskDTO {
  id: string;
  title: string;
  description?: string;
  taskType: CalendarTaskType;
  learningPathId?: string;
  topicId?: string;
  problemId?: string;
  scheduledStart: string;
  scheduledEnd?: string;
  estimatedMinutes: number;
  actualMinutes: number;
  priority: CalendarTaskPriority;
  status: CalendarTaskStatus;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudySessionDTO {
  id: string;
  learningPathId?: string;
  topicId?: string;
  calendarTaskId?: string;
  startedAt: string;
  endedAt?: string;
  durationMinutes?: number;
  notes?: string;
  status: StudySessionStatus;
}
