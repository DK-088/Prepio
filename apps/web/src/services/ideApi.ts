import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CodeRunDTO, CodeSnippetDTO } from '@preppilot/shared-types';
import type { CreateSnippetInput, RunCodeInput } from '@preppilot/validation';
import { snackbar } from '../app/store/snackbarStore';
import { ApiClientError, apiRequest } from './apiClient';

export const ideApi = {
  runCode: (input: RunCodeInput) =>
    apiRequest<CodeRunDTO>('/code/run', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  getRun: (runId: string) => apiRequest<CodeRunDTO>(`/code/runs/${runId}`),
  listSnippets: () => apiRequest<CodeSnippetDTO[]>('/code-snippets?limit=50'),
  createSnippet: (input: CreateSnippetInput) =>
    apiRequest<CodeSnippetDTO>('/code-snippets', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  deleteSnippet: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/code-snippets/${id}`, {
      method: 'DELETE',
    }),
};

export function useSnippets() {
  return useQuery({
    queryKey: ['code-snippets'],
    queryFn: ideApi.listSnippets,
  });
}

export function useRunCode() {
  return useMutation({
    mutationFn: ideApi.runCode,
    onSuccess: (run) => {
      if (run.simulated) {
        snackbar.info('Executed with simulated dev provider');
      } else if (run.status === 'completed') {
        snackbar.success('Execution completed');
      } else if (run.status === 'time_limit_exceeded') {
        snackbar.warning('Execution timed out');
      } else if (run.status === 'runtime_error' || run.status === 'compile_error') {
        snackbar.error(`Execution ended with ${run.status.replace(/_/g, ' ')}`);
      }
    },
    onError: (err) => {
      snackbar.error(
        err instanceof ApiClientError ? err.message : 'Unable to execute code right now',
      );
    },
  });
}

export function useCreateSnippet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ideApi.createSnippet,
    onSuccess: () => {
      snackbar.success('Snippet saved');
      void qc.invalidateQueries({ queryKey: ['code-snippets'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to save snippet');
    },
  });
}

export function useDeleteSnippet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ideApi.deleteSnippet,
    onSuccess: () => {
      snackbar.success('Snippet deleted');
      void qc.invalidateQueries({ queryKey: ['code-snippets'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to delete snippet');
    },
  });
}
