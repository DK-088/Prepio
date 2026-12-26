import { randomUUID } from 'node:crypto';
import type {
  CodeExecutionProvider,
  ExecutionRunInput,
  ExecutionRunResult,
} from './CodeExecutionProvider.js';

/**
 * Dev/test-only mock adapter. NEVER executes user code!
 * Strictly blocked when NODE_ENV === 'production' by config/env.ts.
 */
export class MockExecutionProvider implements CodeExecutionProvider {
  public readonly name = 'mock';

  async run(input: ExecutionRunInput): Promise<ExecutionRunResult> {
    return {
      providerName: this.name,
      providerRunId: `mock-${randomUUID()}`,
      status: 'completed',
      stdout: `[Simulated Output — no code was executed]\nLanguage: ${input.language}\nSource bytes: ${Buffer.byteLength(input.sourceCode, 'utf8')}${input.stdin ? `\nStdin: ${input.stdin}` : ''}`,
      stderr: '',
      exitCode: 0,
      runtimeMs: 12,
      memoryKb: 1024,
      simulated: true,
    };
  }

  async getStatus(providerRunId: string): Promise<ExecutionRunResult> {
    return {
      providerName: this.name,
      providerRunId,
      status: 'completed',
      stdout: '[Simulated Output]',
      exitCode: 0,
      runtimeMs: 12,
      memoryKb: 1024,
      simulated: true,
    };
  }
}
