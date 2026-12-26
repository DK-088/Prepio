import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  ApiResponse,
  PaginationMeta,
  ProblemDetailDTO,
  ProblemEditorialDTO,
  ProblemSummaryDTO,
  SubmissionDTO,
} from '@preppilot/shared-types';
import type { SubmitCodeInput } from '@preppilot/validation';
import { useAuthStore } from '../app/store/authStore';
import { snackbar } from '../app/store/snackbarStore';
import { API_BASE_URL, ApiClientError, apiRequest } from './apiClient';

export interface ProblemsFilter {
  topicId?: string;
  difficulty?: string;
  status?: string;
  q?: string;
  page?: number;
  limit?: number;
}

export const problemsApi = {
  listProblems: async (
    filter: ProblemsFilter,
  ): Promise<{ items: ProblemSummaryDTO[]; meta: PaginationMeta }> => {
    const params = new URLSearchParams();
    if (filter.topicId) params.set('topicId', filter.topicId);
    if (filter.difficulty) params.set('difficulty', filter.difficulty);
    if (filter.status) params.set('status', filter.status);
    if (filter.q) params.set('q', filter.q);
    if (filter.page) params.set('page', String(filter.page));
    if (filter.limit) params.set('limit', String(filter.limit));

    const token = useAuthStore.getState().accessToken;
    const res = await fetch(`${API_BASE_URL}/problems?${params.toString()}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'PrepPilot',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    const payload = (await res.json()) as ApiResponse<ProblemSummaryDTO[], PaginationMeta>;
    if (!payload.success) {
      throw new ApiClientError(payload.error.message, res.status, payload.error.code);
    }
    return {
      items: payload.data,
      meta: payload.meta ?? { page: 1, limit: 20, total: payload.data.length, totalPages: 1 },
    };
  },

  getProblem: (slug: string) => apiRequest<ProblemDetailDTO>(`/problems/${slug}`),
  getEditorial: (slug: string) => apiRequest<ProblemEditorialDTO>(`/problems/${slug}/editorial`),
  submitSolution: (problemId: string, input: SubmitCodeInput) =>
    apiRequest<SubmissionDTO>(`/problems/${problemId}/submit`, {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  listSubmissions: (problemId: string) =>
    apiRequest<SubmissionDTO[]>(`/problems/${problemId}/submissions`),
};

export function useProblems(filter: ProblemsFilter) {
  return useQuery({
    queryKey: ['problems', filter],
    queryFn: () => problemsApi.listProblems(filter),
  });
}

export function useProblem(slug: string | undefined) {
  return useQuery({
    queryKey: ['problem', slug],
    queryFn: () => problemsApi.getProblem(slug!),
    enabled: Boolean(slug),
  });
}

export function useProblemEditorial(slug: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ['problem-editorial', slug],
    queryFn: () => problemsApi.getEditorial(slug!),
    enabled: Boolean(slug && enabled),
  });
}

export function useProblemSubmissions(problemId: string | undefined) {
  return useQuery({
    queryKey: ['problem-submissions', problemId],
    queryFn: () => problemsApi.listSubmissions(problemId!),
    enabled: Boolean(problemId),
  });
}

export function useSubmitSolution(slug: string, problemId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SubmitCodeInput) => problemsApi.submitSolution(problemId, input),
    onSuccess: (sub) => {
      if (sub.status === 'accepted') {
        snackbar.success(
          `Accepted! (${sub.passedTestCases}/${sub.totalTestCases} tests passed)`,
        );
      } else {
        snackbar.error(
          sub.publicResult || `Submission result: ${sub.status.replace(/_/g, ' ')}`,
        );
      }
      void qc.invalidateQueries({ queryKey: ['problem', slug] });
      void qc.invalidateQueries({ queryKey: ['problem-submissions', problemId] });
      void qc.invalidateQueries({ queryKey: ['problems'] });
      void qc.invalidateQueries({ queryKey: ['path-progress'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Submission failed');
    },
  });
}
