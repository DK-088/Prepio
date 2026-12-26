import type { RequestHandler } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  clearRefreshCookie,
  REFRESH_COOKIE_NAME,
  setRefreshCookie,
} from '../../utils/tokens.js';
import {
  getCurrentUserContext,
  loginUser,
  logoutRefreshToken,
  registerUser,
  rotateRefreshToken,
} from './auth.service.js';

export const registerHandler: RequestHandler = async (req, res, next) => {
  try {
    const userAgent = req.header('user-agent');
    const { session, refreshToken } = await registerUser(req.body, userAgent);
    setRefreshCookie(res, refreshToken);
    sendSuccess(res, session, { statusCode: 201, message: 'Account created' });
  } catch (error) {
    next(error);
  }
};

export const loginHandler: RequestHandler = async (req, res, next) => {
  try {
    const userAgent = req.header('user-agent');
    const { session, refreshToken } = await loginUser(req.body, userAgent);
    setRefreshCookie(res, refreshToken);
    sendSuccess(res, session, { message: 'Signed in' });
  } catch (error) {
    next(error);
  }
};

export const refreshHandler: RequestHandler = async (req, res, next) => {
  try {
    const rawCookie = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    const userAgent = req.header('user-agent');
    const { session, refreshToken } = await rotateRefreshToken(rawCookie, userAgent);
    setRefreshCookie(res, refreshToken);
    sendSuccess(res, session);
  } catch (error) {
    clearRefreshCookie(res);
    next(error);
  }
};

export const logoutHandler: RequestHandler = async (req, res, next) => {
  try {
    const rawCookie = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    await logoutRefreshToken(rawCookie);
    clearRefreshCookie(res);
    sendSuccess(res, { loggedOut: true }, { message: 'Signed out' });
  } catch (error) {
    next(error);
  }
};

export const meHandler: RequestHandler = async (req, res, next) => {
  try {
    const context = await getCurrentUserContext(req.user!.id, req.user!.workspaceId);
    sendSuccess(res, context);
  } catch (error) {
    next(error);
  }
};
