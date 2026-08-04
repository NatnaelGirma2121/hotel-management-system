import { authService } from "../services/auth.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendResponse } from "../utils/sendResponse.js";
import { env } from "../config/env.js";

// Refresh token travels as an httpOnly cookie — never accessible to JS in
// the browser, which keeps it safe from XSS even if the SPA were compromised.
const REFRESH_COOKIE = "refreshToken";
const cookieOptions = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: "strict",
  path: "/api/v1/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days, matches JWT_REFRESH_EXPIRES_IN default
};

export const authController = {
  register: asyncHandler(async (req, res) => {
    const user = await authService.register(req.body);
    sendResponse(res, 201, user);
  }),

  verifyEmail: asyncHandler(async (req, res) => {
    await authService.verifyEmail(req.body.token);
    sendResponse(res, 200, { verified: true });
  }),

  login: asyncHandler(async (req, res) => {
    const { user, accessToken, refreshToken } = await authService.login(req.body);
    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions);
    sendResponse(res, 200, { user, accessToken });
  }),

  refresh: asyncHandler(async (req, res) => {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (!token) return sendResponse(res, 401, null);

    const { accessToken, refreshToken } = await authService.refresh(token);
    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions);
    sendResponse(res, 200, { accessToken });
  }),

  logout: asyncHandler(async (req, res) => {
    await authService.logout(req.user.id);
    res.clearCookie(REFRESH_COOKIE, { path: "/api/v1/auth" });
    sendResponse(res, 200, { loggedOut: true });
  }),

  forgotPassword: asyncHandler(async (req, res) => {
    await authService.forgotPassword(req.body.email);
    // Always the same response, whether or not the email exists.
    sendResponse(res, 200, { message: "If that email exists, a reset link has been sent." });
  }),

  resetPassword: asyncHandler(async (req, res) => {
    await authService.resetPassword(req.body);
    sendResponse(res, 200, { reset: true });
  }),

  changePassword: asyncHandler(async (req, res) => {
    await authService.changePassword(req.user.id, req.body);
    sendResponse(res, 200, { changed: true });
  }),

  me: asyncHandler(async (req, res) => {
    const user = await authService.me(req.user.id);
    sendResponse(res, 200, user);
  }),
};
