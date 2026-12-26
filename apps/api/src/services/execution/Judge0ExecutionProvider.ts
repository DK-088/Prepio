import type { CodeRunStatus } from '@preppilot/shared-types';
import { AppError } from '../../utils/AppError.js';
import {
  truncateOutput,
  type CodeExecutionProvider,
  type ExecutionRunInput,
  type ExecutionRunResult,
} from './CodeExecutionProvider.js';

interface Judge0Response {
  token?: string;
  stdout?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  time?: string | null;
  memory?: number | null;
  status?: { id?: number; description?: string };
}

function mapJudge0Status(statusId: number | undefined): CodeRunStatus {
  switch (statusId) {
    case 1:
      return 'queued';
    case 2:
      return 'processing';
    case 3:
      return 'completed';
    case 5:
      return 'time_limit_exceeded';
    case 6:
      return 'compile_error';
    case 7:
    case 8:
    case 9:
    case 10:
    case 11:
    case 12:
      return 'runtime_error';
    default:
      return 'internal_error';
  }
}

export class Judge0ExecutionProvider implements CodeExecutionProvider {
  public readonly name = 'judge0';
  private readonly baseUrl: string;
  private readonly apiKey?: string;
  private readonly jsLanguageId: number;
  private readonly timeoutMs: number;

  constructor(config: {
    baseUrl: string;
    apiKey?: string;
    jsLanguageId: number;
    timeoutMs: number;
  }) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, '');
    this.apiKey = config.apiKey;
    this.jsLanguageId = config.jsLanguageId;
    this.timeoutMs = config.timeoutMs;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.apiKey) {
      headers['X-Auth-Token'] = this.apiKey;
      headers['X-RapidAPI-Key'] = this.apiKey;
    }
    return headers;
  }

  private normalizeResponse(data: Judge0Response, fallbackId?: string): ExecutionRunResult {
    const out = truncateOutput(data.stdout);
    const err = truncateOutput(data.stderr);
    const comp = truncateOutput(data.compile_output);

    const status = mapJudge0Status(data.status?.id);
    const runtimeMs = data.time ? Math.round(Number(data.time) * 1000) : undefined;

    return {
      providerName: this.name,
      providerRunId: data.token ?? fallbackId,
      status,
      stdout: out.text,
      stderr: err.text,
      compileOutput: comp.text,
      runtimeMs: Number.isFinite(runtimeMs) ? runtimeMs : undefined,
      memoryKb: typeof data.memory === 'number' ? data.memory : undefined,
      truncated: out.truncated || err.truncated || comp.truncated,
    };
  }

  private async fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } catch {
      throw new AppError({
        statusCode: 504,
        code: 'EXECUTION_PROVIDER_ERROR',
        message: 'Code execution service timed out or could not be reached',
      });
    } finally {
      clearTimeout(timer);
    }
  }

  async run(input: ExecutionRunInput): Promise<ExecutionRunResult> {
    const url = `${this.baseUrl}/submissions?base64_encoded=false&wait=true`;
    const response = await this.fetchWithTimeout(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        language_id: this.jsLanguageId,
        source_code: input.sourceCode,
        stdin: input.stdin ?? '',
      }),
    });

    if (!response.ok) {
      throw new AppError({
        statusCode: 502,
        code: 'EXECUTION_PROVIDER_ERROR',
        message: 'Code execution provider rejected the request',
      });
    }

    const data = (await response.json()) as Judge0Response;
    return this.normalizeResponse(data);
  }

  async getStatus(providerRunId: string): Promise<ExecutionRunResult> {
    const url = `${this.baseUrl}/submissions/${encodeURIComponent(providerRunId)}?base64_encoded=false`;
    const response = await this.fetchWithTimeout(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new AppError({
        statusCode: 502,
        code: 'EXECUTION_PROVIDER_ERROR',
        message: 'Unable to retrieve execution status from provider',
      });
    }

    const data = (await response.json()) as Judge0Response;
    return this.normalizeResponse(data, providerRunId);
  }
}
