import { z } from "zod";

export const createBookingSchema = {
  body: z
    .object({
      roomId: z.string().uuid(),
      checkIn: z.coerce.date(),
      checkOut: z.coerce.date(),
      guestsCount: z.coerce.number().int().min(1).default(1),
      specialRequests: z.string().max(500).optional(),
    })
    .refine((data) => data.checkOut > data.checkIn, {
      message: "Check-out must be after check-in",
      path: ["checkOut"],
    })
    .refine((data) => data.checkIn >= new Date(new Date().toDateString()), {
      message: "Check-in cannot be in the past",
      path: ["checkIn"],
    }),
};

export const idParamSchema = {
  params: z.object({ id: z.string().uuid() }),
};

export const cancelBookingSchema = {
  params: z.object({ id: z.string().uuid() }),
  body: z.object({ reason: z.string().max(500).optional() }),
};

export const listBookingsQuerySchema = {
  query: z.object({
    status: z
      .enum(["PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED", "NO_SHOW"])
      .optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
};

export const updateBookingStatusSchema = {
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    status: z.enum(["CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "NO_SHOW"]),
  }),
};
