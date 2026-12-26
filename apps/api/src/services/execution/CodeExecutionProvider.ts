import type { CodeRunStatus, ExecutionLanguage } from '@preppilot/shared-types';

export const MAX_OUTPUT_CHARS = 64 * 1024; // 64 KB

export interface ExecutionRunInput {
  language: ExecutionLanguage;
  sourceCode: string;
  stdin?: string;
  timeLimitMs?: number;
  memoryLimitKb?: number;
}

export interface ExecutionRunResult {
  providerName: string;
  providerRunId?: string;
  status: CodeRunStatus;
  stdout?: string;
  stderr?: string;
  compileOutput?: string;
  exitCode?: number;
  runtimeMs?: number;
  memoryKb?: number;
  truncated?: boolean;
  simulated?: boolean;
}

export interface CodeExecutionProvider {
  readonly name: string;
  run(input: ExecutionRunInput): Promise<ExecutionRunResult>;
  getStatus(providerRunId: string): Promise<ExecutionRunResult>;
}

export function truncateOutput(value: string | undefined | null): {
  text?: string;
  truncated: boolean;
} {
  if (value === undefined || value === null) {
    return { text: undefined, truncated: false };
  }
  if (value.length <= MAX_OUTPUT_CHARS) {
    return { text: value, truncated: false };
  }
  return {
    text: `${value.slice(0, MAX_OUTPUT_CHARS)}\n... [output truncated at 64 KB]`,
    truncated: true,
  };
}
