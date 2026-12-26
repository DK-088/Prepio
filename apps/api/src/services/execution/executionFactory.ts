import { getEnv } from '../../config/env.js';
import type { CodeExecutionProvider } from './CodeExecutionProvider.js';
import { DisabledExecutionProvider } from './DisabledExecutionProvider.js';
import { Judge0ExecutionProvider } from './Judge0ExecutionProvider.js';
import { MockExecutionProvider } from './MockExecutionProvider.js';

let overrideProvider: CodeExecutionProvider | null = null;

export function setExecutionProviderForTests(provider: CodeExecutionProvider | null) {
  overrideProvider = provider;
}

export function getExecutionProvider(): CodeExecutionProvider {
  if (overrideProvider) return overrideProvider;

  const env = getEnv();
  switch (env.EXECUTION_PROVIDER) {
    case 'judge0':
      return new Judge0ExecutionProvider({
        baseUrl: env.JUDGE0_BASE_URL!,
        apiKey: env.JUDGE0_API_KEY,
        jsLanguageId: env.JUDGE0_LANGUAGE_JS_ID,
        timeoutMs: env.EXECUTION_TIMEOUT_MS,
      });
    case 'mock':
      return new MockExecutionProvider();
    default:
      return new DisabledExecutionProvider();
  }
}
