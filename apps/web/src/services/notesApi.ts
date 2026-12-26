import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  ApiResponse,
  NotebookDTO,
  NoteDetailDTO,
  NoteSummaryDTO,
  PaginationMeta,
} from '@preppilot/shared-types';
import type {
  CreateNotebookInput,
  CreateNoteInput,
  UpdateNotebookInput,
  UpdateNoteInput,
} from '@preppilot/validation';
import { useAuthStore } from '../app/store/authStore';
import { snackbar } from '../app/store/snackbarStore';
import { API_BASE_URL, ApiClientError, apiRequest } from './apiClient';

export interface NotesFilter {
  q?: string;
  notebookId?: string;
  topicId?: string;
  tag?: string;
  isFavorite?: boolean;
  page?: number;
  limit?: number;
}

export const notesApi = {
  listNotebooks: () => apiRequest<NotebookDTO[]>('/notebooks'),
  createNotebook: (input: CreateNotebookInput) =>
    apiRequest<NotebookDTO>('/notebooks', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateNotebook: (id: string, input: UpdateNotebookInput) =>
    apiRequest<NotebookDTO>(`/notebooks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  deleteNotebook: (id: string, cascade = false) =>
    apiRequest<{ deleted: boolean }>(`/notebooks/${id}${cascade ? '?cascade=true' : ''}`, {
      method: 'DELETE',
    }),

  listNotes: async (
    filter: NotesFilter,
  ): Promise<{ items: NoteSummaryDTO[]; meta: PaginationMeta }> => {
    const params = new URLSearchParams();
    if (filter.q) params.set('q', filter.q);
    if (filter.notebookId) params.set('notebookId', filter.notebookId);
    if (filter.topicId) params.set('topicId', filter.topicId);
    if (filter.tag) params.set('tag', filter.tag);
    if (filter.isFavorite !== undefined) params.set('isFavorite', String(filter.isFavorite));
    if (filter.page) params.set('page', String(filter.page));
    if (filter.limit) params.set('limit', String(filter.limit));

    const token = useAuthStore.getState().accessToken;
    const res = await fetch(`${API_BASE_URL}/notes?${params.toString()}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'PrepPilot',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    const payload = (await res.json()) as ApiResponse<NoteSummaryDTO[], PaginationMeta>;
    if (!payload.success) {
      throw new ApiClientError(payload.error.message, res.status, payload.error.code);
    }
    return {
      items: payload.data,
      meta: payload.meta ?? { page: 1, limit: 20, total: payload.data.length, totalPages: 1 },
    };
  },

  getNote: (id: string) => apiRequest<NoteDetailDTO>(`/notes/${id}`),
  createNote: (input: CreateNoteInput) =>
    apiRequest<NoteDetailDTO>('/notes', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateNote: (id: string, input: UpdateNoteInput) =>
    apiRequest<NoteDetailDTO>(`/notes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  deleteNote: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/notes/${id}`, {
      method: 'DELETE',
    }),
};

export function useNotebooks() {
  return useQuery({
    queryKey: ['notebooks'],
    queryFn: notesApi.listNotebooks,
  });
}

export function useNotes(filter: NotesFilter) {
  return useQuery({
    queryKey: ['notes', filter],
    queryFn: () => notesApi.listNotes(filter),
  });
}

export function useNote(noteId: string | undefined) {
  return useQuery({
    queryKey: ['note', noteId],
    queryFn: () => notesApi.getNote(noteId!),
    enabled: Boolean(noteId),
  });
}

export function useCreateNotebook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notesApi.createNotebook,
    onSuccess: () => {
      snackbar.success('Notebook created');
      void qc.invalidateQueries({ queryKey: ['notebooks'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to create notebook');
    },
  });
}

export function useDeleteNotebook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, cascade }: { id: string; cascade?: boolean }) =>
      notesApi.deleteNotebook(id, cascade),
    onSuccess: () => {
      snackbar.success('Notebook deleted');
      void qc.invalidateQueries({ queryKey: ['notebooks'] });
      void qc.invalidateQueries({ queryKey: ['notes'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to delete notebook');
    },
  });
}

export function useCreateNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notesApi.createNote,
    onSuccess: () => {
      snackbar.success('Note created');
      void qc.invalidateQueries({ queryKey: ['notes'] });
      void qc.invalidateQueries({ queryKey: ['notebooks'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to create note');
    },
  });
}

export function useDeleteNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notesApi.deleteNote,
    onSuccess: () => {
      snackbar.success('Note deleted');
      void qc.invalidateQueries({ queryKey: ['notes'] });
      void qc.invalidateQueries({ queryKey: ['notebooks'] });
    },
    onError: (err) => {
      snackbar.error(err instanceof ApiClientError ? err.message : 'Unable to delete note');
    },
  });
}
