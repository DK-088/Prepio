import type { RequestHandler } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  getUserProfile,
  getUserSettings,
  updateUserProfile,
  updateUserSettings,
} from './users.service.js';

export const getMeProfileHandler: RequestHandler = async (req, res, next) => {
  try {
    const profile = await getUserProfile(req.user!.id);
    sendSuccess(res, profile);
  } catch (error) {
    next(error);
  }
};

export const patchMeProfileHandler: RequestHandler = async (req, res, next) => {
  try {
    const profile = await updateUserProfile(req.user!.id, req.body);
    sendSuccess(res, profile, { message: 'Profile updated' });
  } catch (error) {
    next(error);
  }
};

export const getMeSettingsHandler: RequestHandler = async (req, res, next) => {
  try {
    const settings = await getUserSettings(req.user!.id);
    sendSuccess(res, settings);
  } catch (error) {
    next(error);
  }
};

export const patchMeSettingsHandler: RequestHandler = async (req, res, next) => {
  try {
    const settings = await updateUserSettings(req.user!.id, req.body);
    sendSuccess(res, settings, { message: 'Settings updated' });
  } catch (error) {
    next(error);
  }
};
