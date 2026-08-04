import crypto from "node:crypto";
import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";
import { sendVerificationEmail, sendPasswordResetEmail } from "../utils/email.js";

const SALT_ROUNDS = 12;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

const publicUser = (user) => ({
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  role: user.role,
  isEmailVerified: user.isEmailVerified,
  avatarUrl: user.avatarUrl,
});

// Refresh tokens are stored hashed (like passwords) so a leaked database
// dump can't be replayed directly as valid refresh tokens.
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

export const authService = {
  async register({ firstName, lastName, email, password, phone }) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new ApiError(409, "An account with this email already exists");

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const emailVerifyToken = crypto.randomBytes(32).toString("hex");

    const user = await prisma.user.create({
      data: { firstName, lastName, email, phone, passwordHash, emailVerifyToken },
    });

    await sendVerificationEmail(user.email, emailVerifyToken);

    return publicUser(user);
  },

  async verifyEmail(token) {
    const user = await prisma.user.findFirst({ where: { emailVerifyToken: token } });
    if (!user) throw new ApiError(400, "Invalid or expired verification token");

    await prisma.user.update({
      where: { id: user.id },
      data: { isEmailVerified: true, emailVerifyToken: null },
    });
  },

  async login({ email, password }) {
    const user = await prisma.user.findUnique({ where: { email } });
    // Same error for "no such user" and "wrong password" — never reveal
    // which one it was, that leaks whether an email is registered.
    if (!user || !user.isActive) throw new ApiError(401, "Invalid email or password");

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new ApiError(401, "Invalid email or password");

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: hashToken(refreshToken) },
    });

    return { user: publicUser(user), accessToken, refreshToken };
  },

  async refresh(refreshToken) {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new ApiError(401, "Invalid or expired refresh token");
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || user.refreshToken !== hashToken(refreshToken)) {
      // Token reuse/mismatch: either it was already rotated out, or it's
      // forged. Either way, reject — do not silently issue a new pair.
      throw new ApiError(401, "Invalid or expired refresh token");
    }

    const accessToken = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: hashToken(newRefreshToken) },
    });

    return { accessToken, refreshToken: newRefreshToken };
  },

  async logout(userId) {
    await prisma.user.update({ where: { id: userId }, data: { refreshToken: null } });
  },

  async forgotPassword(email) {
    const user = await prisma.user.findUnique({ where: { email } });
    // Always respond as if it worked, whether or not the email exists —
    // enumeration protection. Only send the email when there IS a user.
    if (!user) return;

    const resetToken = crypto.randomBytes(32).toString("hex");
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: hashToken(resetToken),
        resetTokenExpires: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      },
    });

    await sendPasswordResetEmail(user.email, resetToken);
  },

  async resetPassword({ token, password }) {
    const user = await prisma.user.findFirst({
      where: { resetToken: hashToken(token), resetTokenExpires: { gt: new Date() } },
    });
    if (!user) throw new ApiError(400, "Invalid or expired reset token");

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpires: null,
        refreshToken: null, // force re-login everywhere after a password reset
      },
    });
  },

  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) throw new ApiError(401, "Current password is incorrect");

    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  },

  async me(userId) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new ApiError(404, "User not found");
    return publicUser(user);
  },
};
