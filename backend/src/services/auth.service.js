import bcrypt from "bcryptjs";

import User from "../models/User.js";
import ApiError from "../utils/apiError.js";
import { buildSafeUser } from "../utils/userSerializer.js";
import {
  createRefreshSession,
  generateAccessToken,
  hashToken,
  revokeRefreshSession,
} from "./token.service.js";

export const loginUser = async ({ email, password, ipAddress, userAgent }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+passwordHash",
  );

  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    throw new ApiError(401, "Invalid email or password.");
  }

  if (user.status !== "active") {
    throw new ApiError(403, "This account is inactive.");
  }

  user.lastLoginAt = new Date();
  await user.save();

  const refreshSession = await createRefreshSession({
    userId: user._id,
    ipAddress,
    userAgent,
  });

  return {
    accessToken: generateAccessToken(user),
    user: buildSafeUser(user),
    cookie: {
      name: refreshSession.cookieName,
      value: refreshSession.refreshToken,
      maxAge: refreshSession.maxAge,
    },
  };
};

export const refreshUserSession = async ({
  refreshToken,
  ipAddress,
  userAgent,
}) => {
  if (!refreshToken) {
    throw new ApiError(401, "Refresh token is missing.");
  }

  const tokenHash = hashToken(refreshToken);
  const existingSession = await revokeRefreshSession(tokenHash, {
    expectActive: true,
  });

  if (!existingSession?.user) {
    throw new ApiError(401, "Session expired. Please sign in again.");
  }

  if (existingSession.user.status !== "active") {
    throw new ApiError(401, "User account is unavailable.");
  }

  const replacementSession = await createRefreshSession({
    userId: existingSession.user._id,
    ipAddress,
    userAgent,
  });

  existingSession.replacedByTokenHash = hashToken(replacementSession.refreshToken);
  await existingSession.save();

  return {
    accessToken: generateAccessToken(existingSession.user),
    user: buildSafeUser(existingSession.user),
    cookie: {
      name: replacementSession.cookieName,
      value: replacementSession.refreshToken,
      maxAge: replacementSession.maxAge,
    },
  };
};

export const logoutUser = async (refreshToken) => {
  if (!refreshToken) {
    return;
  }

  await revokeRefreshSession(hashToken(refreshToken), {
    expectActive: false,
  });
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId).lean();

  if (!user || user.status !== "active") {
    throw new ApiError(404, "User not found.");
  }

  return buildSafeUser(user);
};

