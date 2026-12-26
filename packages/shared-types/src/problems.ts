export type ProblemDifficulty = 'easy' | 'medium' | 'hard';
export type UserProblemStatus = 'todo' | 'attempted' | 'solved';

export type SubmissionStatus =
  | 'queued'
  | 'processing'
  | 'accepted'
  | 'wrong_answer'
  | 'runtime_error'
  | 'time_limit_exceeded'
  | 'compile_error'
  | 'internal_error';

export interface ProblemExampleDTO {
  input: string;
  output: string;
  explanation?: string;
}

export interface ProblemHintDTO {
  order: number;
  content: string;
}

export interface ProblemStarterCodeDTO {
  language: string;
  code: string;
}

export interface ProblemSummaryDTO {
  id: string;
  topicId: string;
  learningPathId: string;
  title: string;
  slug: string;
  difficulty: ProblemDifficulty;
  supportedLanguages: string[];
  userStatus: UserProblemStatus;
}

export interface ProblemDetailDTO {
  id: string;
  topicId: string;
  learningPathId: string;
  title: string;
  slug: string;
  statement: string;
  difficulty: ProblemDifficulty;
  supportedLanguages: string[];
  constraints: string[];
  examples: ProblemExampleDTO[];
  hints: ProblemHintDTO[];
  starterCode: ProblemStarterCodeDTO[];
  userStatus: UserProblemStatus;
}

export interface ProblemEditorialDTO {
  explanation: string;
  solutions: Array<{
    language: string;
    code: string;
    timeComplexity?: string;
    spaceComplexity?: string;
  }>;
}

export interface SubmissionDTO {
  id: string;
  problemId: string;
  language: string;
  sourceCode: string;
  executionProvider: string;
  status: SubmissionStatus;
  runtimeMs?: number;
  memoryKb?: number;
  passedTestCases?: number;
  totalTestCases?: number;
  publicResult?: string;
  createdAt: string;
}
