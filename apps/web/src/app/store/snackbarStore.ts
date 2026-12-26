import { create } from 'zustand';

export type SnackbarSeverity = 'success' | 'error' | 'warning' | 'info';

export interface SnackbarItem {
  id: number;
  message: string;
  severity: SnackbarSeverity;
  title?: string;
  autoHideDuration: number;
}

interface ZodLikeError {
  issues?: Array<{ message?: string }>;
}

const DEFAULT_DURATION: Record<SnackbarSeverity, number> = {
  success: 3500,
  info: 3500,
  warning: 5000,
  error: 5000,
};

let nextId = 1;

interface SnackbarState {
  current: SnackbarItem | null;
  queue: SnackbarItem[];
  enqueue: (options: {
    message: string;
    severity: SnackbarSeverity;
    title?: string;
    autoHideDuration?: number;
  }) => number;
  dismiss: (id?: number) => void;
  clearAll: () => void;
}

export const useSnackbarStore = create<SnackbarState>((set, get) => ({
  current: null,
  queue: [],
  enqueue: ({ message, severity, title, autoHideDuration }) => {
    const id = nextId++;
    const item: SnackbarItem = {
      id,
      message,
      severity,
      title,
      autoHideDuration: autoHideDuration ?? DEFAULT_DURATION[severity],
    };

    const { current, queue } = get();
    if (!current) {
      set({ current: item });
    } else {
      // Avoid spamming duplicate identical consecutive messages
      const last = queue[queue.length - 1] ?? current;
      if (last.message === item.message && last.severity === item.severity) {
        return last.id;
      }
      set({ queue: [...queue, item] });
    }
    return id;
  },
  dismiss: (id) => {
    const { current, queue } = get();
    if (id !== undefined && current && current.id !== id) {
      set({ queue: queue.filter((item) => item.id !== id) });
      return;
    }
    const [next, ...rest] = queue;
    set({ current: next ?? null, queue: rest });
  },
  clearAll: () => set({ current: null, queue: [] }),
}));

function extractValidationMessage(input: string | ZodLikeError): string {
  if (typeof input === 'string') return input;
  const first = input.issues?.[0]?.message;
  return first || 'Please check the highlighted fields and try again.';
}

/**
 * Global imperative snackbar helper for validation, API errors, and feedback.
 * Use this everywhere instead of ad-hoc local Alert banners or custom toast state.
 */
export const snackbar = {
  success: (message: string, title?: string, autoHideDuration?: number) =>
    useSnackbarStore.getState().enqueue({ message, severity: 'success', title, autoHideDuration }),
  error: (message: string, title?: string, autoHideDuration?: number) =>
    useSnackbarStore.getState().enqueue({ message, severity: 'error', title, autoHideDuration }),
  warning: (message: string, title?: string, autoHideDuration?: number) =>
    useSnackbarStore.getState().enqueue({ message, severity: 'warning', title, autoHideDuration }),
  info: (message: string, title?: string, autoHideDuration?: number) =>
    useSnackbarStore.getState().enqueue({ message, severity: 'info', title, autoHideDuration }),
  validation: (errorOrMessage: string | ZodLikeError, title = 'Validation error') =>
    useSnackbarStore.getState().enqueue({
      message: extractValidationMessage(errorOrMessage),
      severity: 'error',
      title,
    }),
  dismiss: (id?: number) => useSnackbarStore.getState().dismiss(id),
  clearAll: () => useSnackbarStore.getState().clearAll(),
};
