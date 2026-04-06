import crypto from "crypto";

import jwt from "jsonwebtoken";

import env from "../config/env.js";
import RefreshToken from "../models/RefreshToken.js";
import ApiError from "../utils/apiError.js";

export const generateAccessToken = (user) =>
  jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      schoolId: user.schoolId,
    },
    env.jwtAccessSecret,
    {
      expiresIn: env.jwtAccessExpiresIn,
    },
  );

export const hashToken = (value) =>
  crypto.createHash("sha256").update(value).digest("hex");

export const getRefreshCookieOptions = (maxAge) => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? "none" : "lax",
  maxAge,
  path: `${env.apiPrefix}/auth`,
});

export const clearRefreshTokenCookie = () => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? "none" : "lax",
  path: `${env.apiPrefix}/auth`,
});

export const createRefreshSession = async ({ userId, ipAddress, userAgent }) => {
  const refreshToken = crypto.randomBytes(64).toString("hex");
  const maxAge = env.refreshTokenTtlDays * 24 * 60 * 60 * 1000;

  await RefreshToken.create({
    user: userId,
    tokenHash: hashToken(refreshToken),
    ipAddress,
    userAgent,
    expiresAt: new Date(Date.now() + maxAge),
  });

  return {
    refreshToken,
    maxAge,
    cookieName: env.refreshCookieName,
  };
};

export const revokeRefreshSession = async (
  tokenHash,
  { expectActive = true } = {},
) => {
  const session = await RefreshToken.findOne({
    tokenHash,
  }).populate("user");

  if (!session) {
    if (expectActive) {
      throw new ApiError(401, "Session expired. Please sign in again.");
    }

    return null;
  }

  if (expectActive && (session.isRevoked || session.expiresAt <= new Date())) {
    throw new ApiError(401, "Session expired. Please sign in again.");
  }

  session.isRevoked = true;
  session.revokedAt = new Date();
  await session.save();

  return session;
};

