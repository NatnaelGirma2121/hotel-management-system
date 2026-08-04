import { z } from "zod";

export const createRoomSchema = {
  body: z.object({
    hotelId: z.string().uuid(),
    roomNumber: z.string().min(1),
    roomType: z.string().min(2),
    description: z.string().min(10),
    capacity: z.coerce.number().int().min(1),
    pricePerNight: z.coerce.number().positive(),
    amenityIds: z.array(z.string().uuid()).optional(),
  }),
};

export const updateRoomSchema = {
  params: z.object({ id: z.string().uuid() }),
  body: createRoomSchema.body.partial().extend({
    status: z.enum(["AVAILABLE", "RESERVED", "OCCUPIED", "CLEANING", "MAINTENANCE"]).optional(),
  }),
};

export const idParamSchema = {
  params: z.object({ id: z.string().uuid() }),
};

export const listRoomsQuerySchema = {
  query: z.object({
    hotelId: z.string().uuid().optional(),
    roomType: z.string().optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    capacity: z.coerce.number().int().min(1).optional(),
    // When both dates are given, only rooms with no overlapping CONFIRMED /
    // CHECKED_IN booking in that range are returned — this is what powers
    // the "search by availability" filter on the public Rooms page.
    checkIn: z.coerce.date().optional(),
    checkOut: z.coerce.date().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(12),
  }),
};
