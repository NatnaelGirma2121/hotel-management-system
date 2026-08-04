import { z } from "zod";

export const createHotelSchema = {
  body: z.object({
    name: z.string().min(2).max(150),
    description: z.string().min(10),
    city: z.string().min(2),
    country: z.string().min(2),
    address: z.string().min(5),
    latitude: z.coerce.number().min(-90).max(90).optional(),
    longitude: z.coerce.number().min(-180).max(180).optional(),
    starRating: z.coerce.number().int().min(0).max(5).default(0),
    amenityIds: z.array(z.string().uuid()).optional(),
  }),
};

export const updateHotelSchema = {
  params: z.object({ id: z.string().uuid() }),
  body: createHotelSchema.body.partial(),
};

export const idParamSchema = {
  params: z.object({ id: z.string().uuid() }),
};

export const listHotelsQuerySchema = {
  query: z.object({
    city: z.string().optional(),
    minRating: z.coerce.number().int().min(0).max(5).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(12),
  }),
};
