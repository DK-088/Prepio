import { useQuery } from '@tanstack/react-query';
import type {
  LearningPathDTO,
  ModuleWithTopicsDTO,
  TopicPageDTO,
} from '@preppilot/shared-types';
import { apiRequest } from './apiClient';

export const learningApi = {
  listPaths: () => apiRequest<LearningPathDTO[]>('/learning-paths'),
  getPath: (slug: string) => apiRequest<LearningPathDTO>(`/learning-paths/${slug}`),
  getPathModules: (slug: string) =>
    apiRequest<ModuleWithTopicsDTO[]>(`/learning-paths/${slug}/modules`),
  getTopicPage: (pathSlug: string, topicSlug: string) =>
    apiRequest<TopicPageDTO>(`/learning-paths/${pathSlug}/topics/${topicSlug}`),
};

export function useLearningPaths() {
  return useQuery({
    queryKey: ['learning-paths'],
    queryFn: learningApi.listPaths,
  });
}

export function useLearningPath(slug: string | undefined) {
  return useQuery({
    queryKey: ['learning-path', slug],
    queryFn: () => learningApi.getPath(slug!),
    enabled: Boolean(slug),
  });
}

export function usePathModules(slug: string | undefined) {
  return useQuery({
    queryKey: ['learning-path-modules', slug],
    queryFn: () => learningApi.getPathModules(slug!),
    enabled: Boolean(slug),
  });
}

export function useTopicPage(pathSlug: string | undefined, topicSlug: string | undefined) {
  return useQuery({
    queryKey: ['topic-page', pathSlug, topicSlug],
    queryFn: () => learningApi.getTopicPage(pathSlug!, topicSlug!),
    enabled: Boolean(pathSlug && topicSlug),
  });
}
