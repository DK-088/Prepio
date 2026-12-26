export type InterviewQuestionType = 'technical' | 'behavioral' | 'mcq' | 'coding';
export type InterviewDifficulty = 'easy' | 'medium' | 'hard';
export type QuizAttemptStatus = 'in_progress' | 'completed' | 'abandoned';
export type MockInterviewType = 'dsa' | 'system_design' | 'frontend' | 'backend' | 'behavioral';
export type MockInterviewStatus = 'planned' | 'completed' | 'cancelled';

export interface InterviewQuestionDTO {
  id: string;
  learningPathId?: string;
  topicId?: string;
  question: string;
  questionType: InterviewQuestionType;
  difficulty: InterviewDifficulty;
  options?: Array<{ label: string; text: string }>;
}

export interface InterviewQuestionAnswerDTO {
  id: string;
  answer?: string;
  correctOption?: string;
  explanation?: string;
}

export interface QuizQuestionDTO {
  id: string;
  question: string;
  difficulty: InterviewDifficulty;
  options: Array<{ label: string; text: string }>;
}

export interface QuizAttemptDTO {
  id: string;
  title: string;
  status: QuizAttemptStatus;
  maxScore: number;
  score?: number;
  timeLimitSeconds?: number;
  startedAt: string;
  expiresAt?: string;
  completedAt?: string;
  questions: QuizQuestionDTO[];
}

export interface QuizResultDTO extends QuizAttemptDTO {
  breakdown: Array<{
    questionId: string;
    question: string;
    selectedOption?: string;
    correctOption?: string;
    isCorrect: boolean;
    explanation?: string;
  }>;
}

export interface MockInterviewDTO {
  id: string;
  title: string;
  interviewType: MockInterviewType;
  scheduledAt?: string;
  durationMinutes?: number;
  selfRating?: number;
  strengths?: string;
  areasToImprove?: string;
  notes?: string;
  status: MockInterviewStatus;
  updatedAt: string;
}
