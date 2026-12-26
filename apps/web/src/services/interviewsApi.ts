import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  InterviewQuestionAnswerDTO,
  InterviewQuestionDTO,
  MockInterviewDTO,
  MockInterviewType,
  QuizAttemptDTO,
  QuizResultDTO,
} from '@preppilot/shared-types';
import { snackbar } from '../app/store/snackbarStore';
import { ApiClientError, apiRequest } from './apiClient';

export const interviewsApi = {
  listQuestions: (params?: { questionType?: string; difficulty?: string }) => {
    const sp = new URLSearchParams();
    if (params?.questionType) sp.set('questionType', params.questionType);
    if (params?.difficulty) sp.set('difficulty', params.difficulty);
    const qs = sp.toString();
    return apiRequest<InterviewQuestionDTO[]>(`/interview-questions${qs ? `?${qs}` : ''}`);
  },
  revealAnswer: (id: string) =>
    apiRequest<InterviewQuestionAnswerDTO>(`/interview-questions/${id}/answer`),
  startQuiz: (input: { title?: string; difficulty?: string; count?: number; timeLimitMinutes?: number }) =>
    apiRequest<QuizAttemptDTO>('/quiz-attempts', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  submitQuiz: (id: string, responses: Array<{ questionId: string; selectedOption?: string }>) =>
    apiRequest<QuizResultDTO>(`/quiz-attempts/${id}/submit`, {
      method: 'POST',
      body: JSON.stringify({ responses }),
    }),
  listMocks: () => apiRequest<MockInterviewDTO[]>('/mock-interviews'),
  createMock: (input: { title: string; interviewType: MockInterviewType; durationMinutes?: number; notes?: string }) =>
    apiRequest<MockInterviewDTO>('/mock-interviews', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  deleteMock: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/mock-interviews/${id}`, { method: 'DELETE' }),
};

export function useInterviewQuestions(filter: { questionType?: string; difficulty?: string }) {
  return useQuery({
    queryKey: ['interview-questions', filter],
    queryFn: () => interviewsApi.listQuestions(filter),
  });
}

export function useMockInterviews() {
  return useQuery({
    queryKey: ['mock-interviews'],
    queryFn: interviewsApi.listMocks,
  });
}

export function useCreateMockInterview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: interviewsApi.createMock,
    onSuccess: () => {
      snackbar.success('Mock interview logged');
      void qc.invalidateQueries({ queryKey: ['mock-interviews'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to log mock interview');
    },
  });
}

export function useDeleteMockInterview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: interviewsApi.deleteMock,
    onSuccess: () => {
      snackbar.info('Mock interview deleted');
      void qc.invalidateQueries({ queryKey: ['mock-interviews'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to delete mock');
    },
  });
}
