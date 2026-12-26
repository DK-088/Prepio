import type { RequestHandler } from 'express';
import type { UserRole } from '@preppilot/shared-types';
import { AppError } from '../utils/AppError.js';
import { verifyAccessToken } from '../utils/tokens.js';
import { UserModel } from '../modules/users/user.model.js';
import { WorkspaceMemberModel } from '../modules/workspaces/workspaceMember.model.js';

export interface AuthContext {
  id: string;
  workspaceId: string;
  role: UserRole;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthContext;
  }
}

export const requireAuth: RequestHandler = async (req, _res, next) => {
  try {
    const authHeader = req.header('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError({
        statusCode: 401,
        code: 'AUTHENTICATION_REQUIRED',
        message: 'Authentication required',
      });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new AppError({
        statusCode: 401,
        code: 'AUTHENTICATION_REQUIRED',
        message: 'Authentication required',
      });
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new AppError({
        statusCode: 401,
        code: 'AUTHENTICATION_REQUIRED',
        message: 'Invalid or expired access token',
      });
    }

    const [user, membership] = await Promise.all([
      UserModel.findById(payload.sub).select('status role').lean(),
      WorkspaceMemberModel.findOne({
        userId: payload.sub,
        workspaceId: payload.wid,
      })
        .select('workspaceId')
        .lean(),
    ]);

    if (!user || user.status !== 'active' || !membership) {
      throw new AppError({
        statusCode: 401,
        code: 'AUTHENTICATION_REQUIRED',
        message: 'Account is inactive or access has been revoked',
      });
    }

    req.user = {
      id: payload.sub,
      workspaceId: payload.wid,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export function requireRole(...allowedRoles: UserRole[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      next(
        new AppError({
          statusCode: 401,
          code: 'AUTHENTICATION_REQUIRED',
          message: 'Authentication required',
        }),
      );
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new AppError({
          statusCode: 403,
          code: 'FORBIDDEN',
          message: 'Insufficient permissions',
        }),
      );
      return;
    }

    next();
  };
}
