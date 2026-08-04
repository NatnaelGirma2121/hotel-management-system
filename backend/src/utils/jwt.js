import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

/**
 * Access tokens are short-lived and sent on every request (Authorization
 * header). Refresh tokens are long-lived, stored (hashed) on the User row,
 * and only ever exchanged at POST /auth/refresh to mint a new access token.
 * This split limits the damage window if an access token is intercepted.
 */
export const signAccessToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  });

export const signRefreshToken = (user) =>
  jwt.sign({ sub: user.id }, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn,
  });

export const verifyAccessToken = (token) => jwt.verify(token, env.jwt.accessSecret);

export const verifyRefreshToken = (token) => jwt.verify(token, env.jwt.refreshSecret);
