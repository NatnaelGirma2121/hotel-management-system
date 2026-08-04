import { z } from "zod";

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[0-9]/, "Password must contain a number");

export const registerSchema = {
  body: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    password,
    phone: z.string().optional(),
  }),
};

export const loginSchema = {
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
};

export const forgotPasswordSchema = {
  body: z.object({ email: z.string().email() }),
};

export const resetPasswordSchema = {
  body: z.object({
    token: z.string().min(1),
    password,
  }),
};

export const verifyEmailSchema = {
  body: z.object({ token: z.string().min(1) }),
};

export const changePasswordSchema = {
  body: z.object({
    currentPassword: z.string().min(1),
    newPassword: password,
  }),
};
