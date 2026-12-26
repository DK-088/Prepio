import { create } from 'zustand';
import type {
  AuthSessionDTO,
  CurrentUserDTO,
  UserDTO,
  UserProfileDTO,
  WorkspaceDTO,
} from '@preppilot/shared-types';
import { useThemeStore } from './themeStore';

interface AuthState {
  accessToken: string | null;
  user: UserDTO | null;
  workspace: WorkspaceDTO | null;
  profile: UserProfileDTO | null;
  isInitialized: boolean;
  setSession: (session: AuthSessionDTO) => void;
  setCurrentUser: (data: CurrentUserDTO) => void;
  setProfile: (profile: UserProfileDTO) => void;
  clearSession: () => void;
  markInitialized: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  workspace: null,
  profile: null,
  isInitialized: false,
  setSession: (session) => {
    const themeStore = useThemeStore.getState();
    themeStore.setPreference(session.profile.preferences.theme);
    if (session.profile.preferences.colorPalette) {
      themeStore.setColorPalette(session.profile.preferences.colorPalette);
    }
    set({
      accessToken: session.accessToken,
      user: session.user,
      workspace: session.workspace,
      profile: session.profile,
      isInitialized: true,
    });
  },
  setCurrentUser: (data) => {
    const themeStore = useThemeStore.getState();
    themeStore.setPreference(data.profile.preferences.theme);
    if (data.profile.preferences.colorPalette) {
      themeStore.setColorPalette(data.profile.preferences.colorPalette);
    }
    set({
      user: data.user,
      workspace: data.workspace,
      profile: data.profile,
      isInitialized: true,
    });
  },
  setProfile: (profile) => {
    const themeStore = useThemeStore.getState();
    themeStore.setPreference(profile.preferences.theme);
    if (profile.preferences.colorPalette) {
      themeStore.setColorPalette(profile.preferences.colorPalette);
    }
    set({ profile });
  },
  clearSession: () =>
    set({
      accessToken: null,
      user: null,
      workspace: null,
      profile: null,
      isInitialized: true,
    }),
  markInitialized: () => set({ isInitialized: true }),
}));
