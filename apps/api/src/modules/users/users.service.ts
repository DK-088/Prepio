import type { UserPreferencesDTO, UserProfileDTO } from '@preppilot/shared-types';
import type { UpdateProfileInput, UpdateSettingsInput } from '@preppilot/validation';
import { AppError } from '../../utils/AppError.js';
import { toUserProfileDTO } from '../../utils/dtoMappers.js';
import { UserModel } from './user.model.js';
import { UserProfileModel } from './userProfile.model.js';

export async function getUserProfile(userId: string): Promise<UserProfileDTO> {
  const profile = await UserProfileModel.findOne({ userId });
  if (!profile) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'User profile not found',
    });
  }
  return toUserProfileDTO(profile);
}

export async function updateUserProfile(
  userId: string,
  input: UpdateProfileInput,
): Promise<UserProfileDTO> {
  if (input.name !== undefined) {
    await UserModel.updateOne({ _id: userId }, { $set: { name: input.name } });
  }

  const profileUpdate: Record<string, unknown> = {};
  if (input.displayName !== undefined) profileUpdate.displayName = input.displayName;
  if (input.avatarUrl !== undefined) {
    profileUpdate.avatarUrl = input.avatarUrl === '' ? undefined : input.avatarUrl;
  }
  if (input.timezone !== undefined) profileUpdate.timezone = input.timezone;

  const profile = await UserProfileModel.findOneAndUpdate(
    { userId },
    { $set: profileUpdate },
    { new: true },
  );

  if (!profile) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'User profile not found',
    });
  }

  return toUserProfileDTO(profile);
}

export async function getUserSettings(userId: string): Promise<UserPreferencesDTO> {
  const profile = await getUserProfile(userId);
  return profile.preferences;
}

export async function updateUserSettings(
  userId: string,
  input: UpdateSettingsInput,
): Promise<UserPreferencesDTO> {
  const setFields: Record<string, unknown> = {};
  if (input.theme !== undefined) setFields['preferences.theme'] = input.theme;
  if (input.colorPalette !== undefined) {
    setFields['preferences.colorPalette'] = input.colorPalette;
  }
  if (input.dailyStudyGoalMinutes !== undefined) {
    setFields['preferences.dailyStudyGoalMinutes'] = input.dailyStudyGoalMinutes;
  }
  if (input.preferredStudyDays !== undefined) {
    setFields['preferences.preferredStudyDays'] = input.preferredStudyDays;
  }
  if (input.preferredStudyStart !== undefined) {
    setFields['preferences.preferredStudyStart'] = input.preferredStudyStart;
  }
  if (input.preferredStudyEnd !== undefined) {
    setFields['preferences.preferredStudyEnd'] = input.preferredStudyEnd;
  }

  const profile = await UserProfileModel.findOneAndUpdate(
    { userId },
    { $set: setFields },
    { new: true },
  );

  if (!profile) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'User profile not found',
    });
  }

  return toUserProfileDTO(profile).preferences;
}
