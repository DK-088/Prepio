export type ExecutionLanguage = 'javascript';

export type CodeRunStatus =
  | 'queued'
  | 'processing'
  | 'completed'
  | 'runtime_error'
  | 'time_limit_exceeded'
  | 'compile_error'
  | 'internal_error';

export interface CodeRunDTO {
  id: string;
  language: ExecutionLanguage;
  executionProvider: string;
  status: CodeRunStatus;
  stdout?: string;
  stderr?: string;
  compileOutput?: string;
  exitCode?: number;
  runtimeMs?: number;
  memoryKb?: number;
  truncated?: boolean;
  simulated?: boolean;
  createdAt: string;
}

export interface CodeSnippetDTO {
  id: string;
  title: string;
  language: ExecutionLanguage;
  sourceCode: string;
  topicId?: string;
  problemId?: string;
  updatedAt: string;
}
