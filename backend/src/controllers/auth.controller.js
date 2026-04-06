import asyncHandler from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  clearRefreshTokenCookie,
  getRefreshCookieOptions,
} from "../services/token.service.js";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshUserSession,
} from "../services/auth.service.js";

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser({
    email: req.body.email,
    password: req.body.password,
    ipAddress: req.ip,
    userAgent: req.get("user-agent") ?? "unknown",
  });

  res.cookie(
    result.cookie.name,
    result.cookie.value,
    getRefreshCookieOptions(result.cookie.maxAge),
  );

  sendSuccess(res, {
    message: "Signed in successfully.",
    data: {
      accessToken: result.accessToken,
      user: result.user,
    },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.[req.app.locals.refreshCookieName];

  const result = await refreshUserSession({
    refreshToken,
    ipAddress: req.ip,
    userAgent: req.get("user-agent") ?? "unknown",
  });

  res.cookie(
    result.cookie.name,
    result.cookie.value,
    getRefreshCookieOptions(result.cookie.maxAge),
  );

  sendSuccess(res, {
    message: "Session refreshed successfully.",
    data: {
      accessToken: result.accessToken,
      user: result.user,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.[req.app.locals.refreshCookieName];

  await logoutUser(refreshToken);
  res.clearCookie(
    req.app.locals.refreshCookieName,
    clearRefreshTokenCookie(),
  );

  sendSuccess(res, {
    message: "Signed out successfully.",
    data: null,
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user.id);

  sendSuccess(res, {
    message: "Current user profile fetched successfully.",
    data: user,
  });
});

