import { z } from "zod";

export const createReviewSchema = {
  body: z.object({
    hotelId: z.string().uuid(),
    bookingId: z.string().uuid().optional(),
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().min(5).max(1000),
  }),
};

export const idParamSchema = {
  params: z.object({ id: z.string().uuid() }),
};

export const listReviewsQuerySchema = {
  query: z.object({
    status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
};

export const moderateReviewSchema = {
  params: z.object({ id: z.string().uuid() }),
  body: z.object({ status: z.enum(["APPROVED", "REJECTED"]) }),
};
