import { AppError } from '../../utils/AppError.js';
import type {
  CodeExecutionProvider,
  ExecutionRunInput,
  ExecutionRunResult,
} from './CodeExecutionProvider.js';

export class DisabledExecutionProvider implements CodeExecutionProvider {
  public readonly name = 'disabled';

  async run(_input: ExecutionRunInput): Promise<ExecutionRunResult> {
    throw new AppError({
      statusCode: 503,
      code: 'EXECUTION_PROVIDER_ERROR',
      message:
        'Isolated code execution is not configured yet. Set EXECUTION_PROVIDER=judge0 with JUDGE0_BASE_URL to enable live execution.',
    });
  }

  async getStatus(_providerRunId: string): Promise<ExecutionRunResult> {
    throw new AppError({
      statusCode: 503,
      code: 'EXECUTION_PROVIDER_ERROR',
      message: 'Isolated code execution is not configured.',
    });
  }
}
