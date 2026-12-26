import type { ColorPaletteId, ThemePreference } from './index.js';

export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'disabled' | 'pending';
export type WorkspaceType = 'personal' | 'team';
export type WorkspaceMemberRole = 'owner' | 'admin' | 'member';

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceDTO {
  id: string;
  name: string;
  slug: string;
  type: WorkspaceType;
  role: WorkspaceMemberRole;
}

export interface UserPreferencesDTO {
  theme: ThemePreference;
  colorPalette?: ColorPaletteId;
  dailyStudyGoalMinutes: number;
  preferredStudyDays: number[];
  preferredStudyStart?: string;
  preferredStudyEnd?: string;
}

export interface UserProfileDTO {
  id: string;
  userId: string;
  displayName?: string;
  avatarUrl?: string;
  timezone: string;
  preferences: UserPreferencesDTO;
  updatedAt: string;
}

export interface AuthSessionDTO {
  accessToken: string;
  user: UserDTO;
  workspace: WorkspaceDTO;
  profile: UserProfileDTO;
}

export interface CurrentUserDTO {
  user: UserDTO;
  workspace: WorkspaceDTO;
  profile: UserProfileDTO;
}
