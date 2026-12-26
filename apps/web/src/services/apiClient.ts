import type { ApiResponse, AuthSessionDTO } from '@preppilot/shared-types';
import { useAuthStore } from '../app/store/authStore';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api/v1').replace(
  /\/+$/,
  '',
);

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number, code = 'INTERNAL_SERVER_ERROR') {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

let refreshPromise: Promise<string | null> | null = null;

export async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'PrepPilot',
          },
        });
        if (!res.ok) {
          useAuthStore.getState().clearSession();
          return null;
        }
        const payload = (await res.json()) as ApiResponse<AuthSessionDTO>;
        if (!payload.success) {
          useAuthStore.getState().clearSession();
          return null;
        }
        useAuthStore.getState().setSession(payload.data);
        return payload.data.accessToken;
      } catch {
        useAuthStore.getState().clearSession();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export async function apiRequest<TData>(
  path: string,
  init?: RequestInit & { skipAuthRefresh?: boolean },
): Promise<TData> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const { skipAuthRefresh, ...fetchInit } = init ?? {};

  const doFetch = async (token: string | null) =>
    fetch(`${API_BASE_URL}${normalizedPath}`, {
      ...fetchInit,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'PrepPilot',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...fetchInit.headers,
      },
    });

  let response = await doFetch(useAuthStore.getState().accessToken);

  if (response.status === 401 && !skipAuthRefresh) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      response = await doFetch(newToken);
    }
  }

  const payload = (await response.json().catch(() => null)) as ApiResponse<TData> | null;

  if (!payload) {
    throw new ApiClientError('Unexpected empty response from server', response.status);
  }

  if (!payload.success) {
    throw new ApiClientError(payload.error.message, response.status, payload.error.code);
  }

  if (!response.ok) {
    throw new ApiClientError('Request failed', response.status);
  }

  return payload.data;
}

export { API_BASE_URL };
