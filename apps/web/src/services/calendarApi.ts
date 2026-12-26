import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CalendarTaskDTO, StudySessionDTO } from '@preppilot/shared-types';
import type {
  CreateCalendarTaskInput,
  StartStudySessionInput,
  UpdateCalendarTaskInput,
} from '@preppilot/validation';
import { snackbar } from '../app/store/snackbarStore';
import { ApiClientError, apiRequest } from './apiClient';

export const calendarApi = {
  listTasks: (params?: { start?: string; end?: string; overdue?: boolean }) => {
    const sp = new URLSearchParams();
    if (params?.start) sp.set('start', params.start);
    if (params?.end) sp.set('end', params.end);
    if (params?.overdue) sp.set('overdue', 'true');
    const qs = sp.toString();
    return apiRequest<CalendarTaskDTO[]>(`/calendar/tasks${qs ? `?${qs}` : ''}`);
  },
  createTask: (input: CreateCalendarTaskInput) =>
    apiRequest<CalendarTaskDTO>('/calendar/tasks', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateTask: (id: string, input: UpdateCalendarTaskInput) =>
    apiRequest<CalendarTaskDTO>(`/calendar/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  completeTask: (id: string) =>
    apiRequest<CalendarTaskDTO>(`/calendar/tasks/${id}/complete`, { method: 'POST' }),
  cancelTask: (id: string) =>
    apiRequest<CalendarTaskDTO>(`/calendar/tasks/${id}/cancel`, { method: 'POST' }),
  getActiveSession: () => apiRequest<StudySessionDTO | null>('/study-sessions/active'),
  startSession: (input: StartStudySessionInput) =>
    apiRequest<StudySessionDTO>('/study-sessions/start', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  stopSession: (id: string, notes?: string) =>
    apiRequest<StudySessionDTO>(`/study-sessions/${id}/stop`, {
      method: 'POST',
      body: JSON.stringify({ notes }),
    }),
  discardSession: (id: string) =>
    apiRequest<StudySessionDTO>(`/study-sessions/${id}/discard`, { method: 'POST' }),
};

export function useCalendarTasks() {
  return useQuery({
    queryKey: ['calendar-tasks'],
    queryFn: () => calendarApi.listTasks(),
  });
}

export function useOverdueTasks() {
  return useQuery({
    queryKey: ['calendar-tasks-overdue'],
    queryFn: () => calendarApi.listTasks({ overdue: true }),
  });
}

export function useActiveStudySession() {
  return useQuery({
    queryKey: ['study-session-active'],
    queryFn: calendarApi.getActiveSession,
  });
}

export function useCreateCalendarTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: calendarApi.createTask,
    onSuccess: () => {
      snackbar.success('Study task scheduled');
      void qc.invalidateQueries({ queryKey: ['calendar-tasks'] });
      void qc.invalidateQueries({ queryKey: ['calendar-tasks-overdue'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to schedule task');
    },
  });
}

export function useUpdateCalendarTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateCalendarTaskInput }) =>
      calendarApi.updateTask(id, input),
    onSuccess: () => {
      snackbar.success('Task updated');
      void qc.invalidateQueries({ queryKey: ['calendar-tasks'] });
      void qc.invalidateQueries({ queryKey: ['calendar-tasks-overdue'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to update task');
    },
  });
}

export function useCompleteCalendarTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: calendarApi.completeTask,
    onSuccess: () => {
      snackbar.success('Task marked complete');
      void qc.invalidateQueries({ queryKey: ['calendar-tasks'] });
      void qc.invalidateQueries({ queryKey: ['calendar-tasks-overdue'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to complete task');
    },
  });
}

export function useCancelCalendarTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: calendarApi.cancelTask,
    onSuccess: () => {
      snackbar.info('Task cancelled');
      void qc.invalidateQueries({ queryKey: ['calendar-tasks'] });
      void qc.invalidateQueries({ queryKey: ['calendar-tasks-overdue'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to cancel task');
    },
  });
}

export function useStudySessionActions() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ['study-session-active'] });
    void qc.invalidateQueries({ queryKey: ['calendar-tasks'] });
  };

  return {
    start: useMutation({
      mutationFn: calendarApi.startSession,
      onSuccess: () => {
        snackbar.success('Study timer started');
        invalidate();
      },
      onError: (err) => {
        snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to start timer');
      },
    }),
    stop: useMutation({
      mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
        calendarApi.stopSession(id, notes),
      onSuccess: (s) => {
        snackbar.success(`Session saved (${s.durationMinutes ?? 1} min)`);
        invalidate();
      },
      onError: (err) => {
        snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to stop timer');
      },
    }),
    discard: useMutation({
      mutationFn: calendarApi.discardSession,
      onSuccess: () => {
        snackbar.info('Study session discarded');
        invalidate();
      },
      onError: (err) => {
        snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to discard timer');
      },
    }),
  };
}
