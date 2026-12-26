import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import type {
  AuthSessionDTO,
  CurrentUserDTO,
} from '@preppilot/shared-types';
import type { LoginInput, RegisterInput } from '@preppilot/validation';
import { AppError } from '../../utils/AppError.js';
import { toUserDTO, toUserProfileDTO, toWorkspaceDTO } from '../../utils/dtoMappers.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import {
  generateRefreshToken,
  hashToken,
  signAccessToken,
} from '../../utils/tokens.js';
import { UserModel } from '../users/user.model.js';
import { UserProfileModel } from '../users/userProfile.model.js';
import { WorkspaceModel } from '../workspaces/workspace.model.js';
import { WorkspaceMemberModel } from '../workspaces/workspaceMember.model.js';
import { RefreshTokenModel } from './refreshToken.model.js';

function createPersonalWorkspaceSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const suffix = randomBytes(4).toString('hex');
  return `${base || 'personal'}-${suffix}`;
}

async function isReplicaSet(): Promise<boolean> {
  try {
    const admin = mongoose.connection.db?.admin();
    if (!admin) return false;
    const hello = await admin.command({ hello: 1 });
    return Boolean(hello.setName);
  } catch {
    return false;
  }
}

export async function registerUser(
  input: RegisterInput,
  userAgent?: string,
): Promise<{ session: AuthSessionDTO; refreshToken: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await UserModel.findOne({ email: normalizedEmail }).select('_id').lean();
  if (existing) {
    throw new AppError({
      statusCode: 409,
      code: 'CONFLICT',
      message: 'An account with this email already exists',
    });
  }

  const passwordHash = await hashPassword(input.password);
  const useTransactions = await isReplicaSet();

  const workspaceSlug = createPersonalWorkspaceSlug(input.name);
  const { rawToken, tokenHash, familyId, expiresAt } = generateRefreshToken();

  let user;
  let profile;
  let workspace;

  if (useTransactions) {
    const dbSession = await mongoose.startSession();
    try {
      await dbSession.withTransaction(async () => {
        const [createdUser] = await UserModel.create(
          [
            {
              name: input.name,
              email: normalizedEmail,
              passwordHash,
              status: 'active',
              role: 'user',
            },
          ],
          { session: dbSession },
        );
        if (!createdUser) throw new Error('Failed to create user');
        user = createdUser;

        const [createdProfile] = await UserProfileModel.create(
          [
            {
              userId: user._id,
              displayName: input.name,
              timezone: input.timezone || 'Asia/Kolkata',
            },
          ],
          { session: dbSession },
        );
        if (!createdProfile) throw new Error('Failed to create profile');
        profile = createdProfile;

        const [createdWorkspace] = await WorkspaceModel.create(
          [
            {
              name: `${input.name}'s Workspace`,
              slug: workspaceSlug,
              ownerUserId: user._id,
              type: 'personal',
            },
          ],
          { session: dbSession },
        );
        if (!createdWorkspace) throw new Error('Failed to create workspace');
        workspace = createdWorkspace;

        await WorkspaceMemberModel.create(
          [
            {
              workspaceId: workspace._id,
              userId: user._id,
              role: 'owner',
            },
          ],
          { session: dbSession },
        );

        await RefreshTokenModel.create(
          [
            {
              userId: user._id,
              workspaceId: workspace._id,
              tokenHash,
              familyId,
              expiresAt,
              userAgent,
            },
          ],
          { session: dbSession },
        );
      });
    } finally {
      await dbSession.endSession();
    }
  } else {
    // Standalone local MongoDB fallback with compensating rollback cleanup
    let createdUserId: mongoose.Types.ObjectId | null = null;
    let createdWorkspaceId: mongoose.Types.ObjectId | null = null;
    try {
      user = await UserModel.create({
        name: input.name,
        email: normalizedEmail,
        passwordHash,
        status: 'active',
        role: 'user',
      });
      createdUserId = user._id;

      profile = await UserProfileModel.create({
        userId: user._id,
        displayName: input.name,
        timezone: input.timezone || 'Asia/Kolkata',
      });

      workspace = await WorkspaceModel.create({
        name: `${input.name}'s Workspace`,
        slug: workspaceSlug,
        ownerUserId: user._id,
        type: 'personal',
      });
      createdWorkspaceId = workspace._id;

      await WorkspaceMemberModel.create({
        workspaceId: workspace._id,
        userId: user._id,
        role: 'owner',
      });

      await RefreshTokenModel.create({
        userId: user._id,
        workspaceId: workspace._id,
        tokenHash,
        familyId,
        expiresAt,
        userAgent,
      });
    } catch (error) {
      if (createdUserId) {
        await Promise.allSettled([
          RefreshTokenModel.deleteMany({ userId: createdUserId }),
          WorkspaceMemberModel.deleteMany({ userId: createdUserId }),
          createdWorkspaceId
            ? WorkspaceModel.deleteOne({ _id: createdWorkspaceId })
            : Promise.resolve(),
          UserProfileModel.deleteOne({ userId: createdUserId }),
          UserModel.deleteOne({ _id: createdUserId }),
        ]);
      }
      throw error;
    }
  }

  if (!user || !profile || !workspace) {
    throw new AppError({
      statusCode: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Failed to initialize account',
    });
  }

  const accessToken = signAccessToken({
    sub: user._id.toString(),
    wid: workspace._id.toString(),
    role: user.role,
  });

  return {
    refreshToken: rawToken,
    session: {
      accessToken,
      user: toUserDTO(user),
      workspace: toWorkspaceDTO(workspace, 'owner'),
      profile: toUserProfileDTO(profile),
    },
  };
}

export async function loginUser(
  input: LoginInput,
  userAgent?: string,
): Promise<{ session: AuthSessionDTO; refreshToken: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const user = await UserModel.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user) {
    throw new AppError({
      statusCode: 401,
      code: 'AUTHENTICATION_REQUIRED',
      message: 'Invalid email or password',
    });
  }

  const isPasswordValid = await verifyPassword(input.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError({
      statusCode: 401,
      code: 'AUTHENTICATION_REQUIRED',
      message: 'Invalid email or password',
    });
  }

  if (user.status !== 'active') {
    throw new AppError({
      statusCode: 403,
      code: 'FORBIDDEN',
      message: 'This account is disabled',
    });
  }

  const [profile, membership] = await Promise.all([
    UserProfileModel.findOne({ userId: user._id }),
    WorkspaceMemberModel.findOne({ userId: user._id }).sort({ joinedAt: 1 }),
  ]);

  if (!profile || !membership) {
    throw new AppError({
      statusCode: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Account profile or workspace is missing',
    });
  }

  const workspace = await WorkspaceModel.findById(membership.workspaceId);
  if (!workspace) {
    throw new AppError({
      statusCode: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Workspace not found',
    });
  }

  const { rawToken, tokenHash, familyId, expiresAt } = generateRefreshToken();
  await RefreshTokenModel.create({
    userId: user._id,
    workspaceId: workspace._id,
    tokenHash,
    familyId,
    expiresAt,
    userAgent,
  });

  const accessToken = signAccessToken({
    sub: user._id.toString(),
    wid: workspace._id.toString(),
    role: user.role,
  });

  return {
    refreshToken: rawToken,
    session: {
      accessToken,
      user: toUserDTO(user),
      workspace: toWorkspaceDTO(workspace, membership.role),
      profile: toUserProfileDTO(profile),
    },
  };
}

export async function rotateRefreshToken(
  rawCookieToken: string | undefined,
  userAgent?: string,
): Promise<{ session: AuthSessionDTO; refreshToken: string }> {
  if (!rawCookieToken) {
    throw new AppError({
      statusCode: 401,
      code: 'AUTHENTICATION_REQUIRED',
      message: 'Refresh token missing',
    });
  }

  const incomingHash = hashToken(rawCookieToken);
  const stored = await RefreshTokenModel.findOne({ tokenHash: incomingHash }).select('+tokenHash');

  if (!stored) {
    throw new AppError({
      statusCode: 401,
      code: 'AUTHENTICATION_REQUIRED',
      message: 'Invalid refresh token',
    });
  }

  // Reuse detection: if an already-revoked token is replayed, revoke the entire family
  if (stored.revokedAt) {
    await RefreshTokenModel.updateMany(
      { familyId: stored.familyId, revokedAt: { $exists: false } },
      { $set: { revokedAt: new Date() } },
    );
    throw new AppError({
      statusCode: 401,
      code: 'AUTHENTICATION_REQUIRED',
      message: 'Session revoked due to token reuse',
    });
  }

  if (stored.expiresAt.getTime() <= Date.now()) {
    stored.revokedAt = new Date();
    await stored.save();
    throw new AppError({
      statusCode: 401,
      code: 'AUTHENTICATION_REQUIRED',
      message: 'Refresh token expired',
    });
  }

  const [user, profile, workspace, membership] = await Promise.all([
    UserModel.findById(stored.userId),
    UserProfileModel.findOne({ userId: stored.userId }),
    WorkspaceModel.findById(stored.workspaceId),
    WorkspaceMemberModel.findOne({
      userId: stored.userId,
      workspaceId: stored.workspaceId,
    }),
  ]);

  if (!user || user.status !== 'active' || !profile || !workspace || !membership) {
    stored.revokedAt = new Date();
    await stored.save();
    throw new AppError({
      statusCode: 401,
      code: 'AUTHENTICATION_REQUIRED',
      message: 'Account is inactive',
    });
  }

  const nextToken = generateRefreshToken();
  stored.revokedAt = new Date();
  stored.replacedByTokenHash = nextToken.tokenHash;
  await stored.save();

  await RefreshTokenModel.create({
    userId: user._id,
    workspaceId: workspace._id,
    tokenHash: nextToken.tokenHash,
    familyId: stored.familyId,
    expiresAt: nextToken.expiresAt,
    userAgent,
  });

  const accessToken = signAccessToken({
    sub: user._id.toString(),
    wid: workspace._id.toString(),
    role: user.role,
  });

  return {
    refreshToken: nextToken.rawToken,
    session: {
      accessToken,
      user: toUserDTO(user),
      workspace: toWorkspaceDTO(workspace, membership.role),
      profile: toUserProfileDTO(profile),
    },
  };
}

export async function logoutRefreshToken(rawCookieToken: string | undefined): Promise<void> {
  if (!rawCookieToken) return;
  const incomingHash = hashToken(rawCookieToken);
  const stored = await RefreshTokenModel.findOne({ tokenHash: incomingHash }).lean();
  if (!stored) return;

  await RefreshTokenModel.updateMany(
    { familyId: stored.familyId, revokedAt: { $exists: false } },
    { $set: { revokedAt: new Date() } },
  );
}

export async function getCurrentUserContext(
  userId: string,
  workspaceId: string,
): Promise<CurrentUserDTO> {
  const [user, profile, workspace, membership] = await Promise.all([
    UserModel.findById(userId),
    UserProfileModel.findOne({ userId }),
    WorkspaceModel.findById(workspaceId),
    WorkspaceMemberModel.findOne({ userId, workspaceId }),
  ]);

  if (!user || !profile || !workspace || !membership) {
    throw new AppError({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'User context not found',
    });
  }

  return {
    user: toUserDTO(user),
    workspace: toWorkspaceDTO(workspace, membership.role),
    profile: toUserProfileDTO(profile),
  };
}
