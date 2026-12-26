import type { UserDTO, UserProfileDTO, WorkspaceDTO } from '@preppilot/shared-types';
import type { UserDoc } from '../modules/users/user.model.js';
import type { UserProfileDoc } from '../modules/users/userProfile.model.js';
import type { WorkspaceDoc } from '../modules/workspaces/workspace.model.js';
import type { WorkspaceMemberRole } from '@preppilot/shared-types';

export function toUserDTO(user: Pick<UserDoc, '_id' | 'name' | 'email' | 'role' | 'status' | 'createdAt' | 'updatedAt'>): UserDTO {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export function toWorkspaceDTO(
  workspace: Pick<WorkspaceDoc, '_id' | 'name' | 'slug' | 'type'>,
  role: WorkspaceMemberRole,
): WorkspaceDTO {
  return {
    id: workspace._id.toString(),
    name: workspace.name,
    slug: workspace.slug,
    type: workspace.type,
    role,
  };
}

export function toUserProfileDTO(profile: UserProfileDoc): UserProfileDTO {
  return {
    id: profile._id.toString(),
    userId: profile.userId.toString(),
    displayName: profile.displayName ?? undefined,
    avatarUrl: profile.avatarUrl ?? undefined,
    timezone: profile.timezone,
    preferences: {
      theme: profile.preferences.theme,
      colorPalette: profile.preferences.colorPalette ?? 'forest-green',
      dailyStudyGoalMinutes: profile.preferences.dailyStudyGoalMinutes,
      preferredStudyDays: [...(profile.preferences.preferredStudyDays ?? [])],
      preferredStudyStart: profile.preferences.preferredStudyStart ?? undefined,
      preferredStudyEnd: profile.preferences.preferredStudyEnd ?? undefined,
    },
    updatedAt: profile.updatedAt.toISOString(),
  };
}
