import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  EnrollmentDTO,
  LearningProgressDTO,
  PathProgressSummaryDTO,
  TopicActivities,
} from '@preppilot/shared-types';
import { snackbar } from '../app/store/snackbarStore';
import { ApiClientError, apiRequest } from './apiClient';

export const progressApi = {
  enrollPath: (pathId: string) =>
    apiRequest<EnrollmentDTO>(`/learning-paths/${pathId}/enroll`, {
      method: 'POST',
    }),
  getPathProgress: (slug: string) =>
    apiRequest<PathProgressSummaryDTO>(`/learning-paths/${slug}/progress`),
  listProgress: () => apiRequest<LearningProgressDTO[]>('/learning/progress'),
  updateTopicProgress: (topicId: string, activities: Partial<TopicActivities>) =>
    apiRequest<LearningProgressDTO>(`/topics/${topicId}/progress`, {
      method: 'PUT',
      body: JSON.stringify({ activities }),
    }),
};

export function usePathProgress(slug: string | undefined) {
  return useQuery({
    queryKey: ['path-progress', slug],
    queryFn: () => progressApi.getPathProgress(slug!),
    enabled: Boolean(slug),
  });
}

export function useEnrollPath(slug: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (pathId: string) => progressApi.enrollPath(pathId),
    onSuccess: () => {
      snackbar.success('Enrolled in learning path');
      void qc.invalidateQueries({ queryKey: ['path-progress', slug] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to enroll right now');
    },
  });
}

export function useUpdateTopicProgress(pathSlug: string, topicId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (activities: Partial<TopicActivities>) =>
      progressApi.updateTopicProgress(topicId, activities),
    onSuccess: (updated) => {
      if (updated.status === 'completed') {
        snackbar.success('Topic completed! (100%)');
      } else {
        snackbar.success(`Progress saved (${updated.completionPercentage}%)`);
      }
      void qc.invalidateQueries({ queryKey: ['path-progress', pathSlug] });
    },
    onError: (err) => {
      snackbar.error(
        err instanceof ApiClientError ? err.message : 'Could not update progress',
      );
    },
  });
}
