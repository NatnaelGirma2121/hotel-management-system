import { z } from "zod";

export const createEmployeeSchema = {
  body: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(8),
    role: z.enum(["RECEPTIONIST", "MANAGER", "ADMIN"]),
    hotelId: z.string().uuid().optional(),
    jobTitle: z.string().min(2),
    department: z.string().optional(),
    hireDate: z.coerce.date(),
    salary: z.coerce.number().positive().optional(),
  }),
};

export const updateEmployeeSchema = {
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    jobTitle: z.string().min(2).optional(),
    department: z.string().optional(),
    hotelId: z.string().uuid().nullable().optional(),
    salary: z.coerce.number().positive().optional(),
    status: z.enum(["ACTIVE", "ON_LEAVE", "TERMINATED"]).optional(),
  }),
};

export const idParamSchema = {
  params: z.object({ id: z.string().uuid() }),
};
