import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AnalyticsOverviewDTO,
  DailyActivityPoint,
  DashboardSummaryDTO,
  GlobalSearchResultDTO,
  RevisionRating,
  RevisionTaskDTO,
} from '@preppilot/shared-types';
import { snackbar } from '../app/store/snackbarStore';
import { ApiClientError, apiRequest } from './apiClient';

export const dashboardApi = {
  getSummary: () => apiRequest<DashboardSummaryDTO>('/dashboard/summary'),
  getAnalyticsOverview: () => apiRequest<AnalyticsOverviewDTO>('/analytics/overview'),
  getAnalyticsActivity: (days = 30) =>
    apiRequest<DailyActivityPoint[]>(`/analytics/activity?days=${days}`),
  search: (q: string) =>
    apiRequest<GlobalSearchResultDTO>(`/search?q=${encodeURIComponent(q)}`),
  listRevisions: (bucket: 'due' | 'upcoming' | 'all' = 'all') =>
    apiRequest<RevisionTaskDTO[]>(`/revision/tasks?bucket=${bucket}`),
  completeRevision: (id: string, difficultyRating: RevisionRating, notes?: string) =>
    apiRequest<{ completed: RevisionTaskDTO; nextTask: RevisionTaskDTO }>(
      `/revision/tasks/${id}/complete`,
      { method: 'POST', body: JSON.stringify({ difficultyRating, notes }) },
    ),
  skipRevision: (id: string) =>
    apiRequest<RevisionTaskDTO>(`/revision/tasks/${id}/skip`, { method: 'POST' }),
};

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: dashboardApi.getSummary,
  });
}

export function useAnalyticsOverview() {
  return useQuery({
    queryKey: ['analytics-overview'],
    queryFn: dashboardApi.getAnalyticsOverview,
  });
}

export function useAnalyticsActivity(days = 30) {
  return useQuery({
    queryKey: ['analytics-activity', days],
    queryFn: () => dashboardApi.getAnalyticsActivity(days),
  });
}

export function useRevisions(bucket: 'due' | 'upcoming' | 'all' = 'all') {
  return useQuery({
    queryKey: ['revisions', bucket],
    queryFn: () => dashboardApi.listRevisions(bucket),
  });
}

export function useCompleteRevision() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      difficultyRating,
      notes,
    }: {
      id: string;
      difficultyRating: RevisionRating;
      notes?: string;
    }) => dashboardApi.completeRevision(id, difficultyRating, notes),
    onSuccess: (res) => {
      snackbar.success(`Next review scheduled in ${res.nextTask.intervalDays} day(s)`);
      void qc.invalidateQueries({ queryKey: ['revisions'] });
      void qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      void qc.invalidateQueries({ queryKey: ['analytics-overview'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to complete revision');
    },
  });
}

export function useSkipRevision() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: dashboardApi.skipRevision,
    onSuccess: () => {
      snackbar.info('Revision skipped');
      void qc.invalidateQueries({ queryKey: ['revisions'] });
      void qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to skip revision');
    },
  });
}
