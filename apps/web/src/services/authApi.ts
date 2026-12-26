import type {
  AuthSessionDTO,
  CurrentUserDTO,
  UserPreferencesDTO,
  UserProfileDTO,
} from '@preppilot/shared-types';
import type {
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
  UpdateSettingsInput,
} from '@preppilot/validation';
import { apiRequest } from './apiClient';

export const authApi = {
  register: (input: RegisterInput) =>
    apiRequest<AuthSessionDTO>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
      skipAuthRefresh: true,
    }),

  login: (input: LoginInput) =>
    apiRequest<AuthSessionDTO>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
      skipAuthRefresh: true,
    }),

  logout: () =>
    apiRequest<{ loggedOut: boolean }>('/auth/logout', {
      method: 'POST',
      skipAuthRefresh: true,
    }),

  me: () => apiRequest<CurrentUserDTO>('/auth/me'),
};

export const usersApi = {
  getProfile: () => apiRequest<UserProfileDTO>('/users/me'),
  updateProfile: (input: UpdateProfileInput) =>
    apiRequest<UserProfileDTO>('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  getSettings: () => apiRequest<UserPreferencesDTO>('/users/me/settings'),
  updateSettings: (input: UpdateSettingsInput) =>
    apiRequest<UserPreferencesDTO>('/users/me/settings', {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
};
