import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";

const BLOCKING_STATUSES = ["PENDING", "CONFIRMED", "CHECKED_IN"];

export const roomService = {
  async list({ hotelId, roomType, minPrice, maxPrice, capacity, checkIn, checkOut, page, limit }) {
    const where = {
      ...(hotelId ? { hotelId } : {}),
      ...(roomType ? { roomType: { equals: roomType, mode: "insensitive" } } : {}),
      ...(capacity ? { capacity: { gte: capacity } } : {}),
      ...(minPrice || maxPrice
        ? {
            pricePerNight: {
              ...(minPrice ? { gte: minPrice } : {}),
              ...(maxPrice ? { lte: maxPrice } : {}),
            },
          }
        : {}),
      // Exclude rooms that have a blocking booking overlapping the requested
      // date range: overlap condition is (existing.checkIn < newCheckOut) AND
      // (existing.checkOut > newCheckIn).
      ...(checkIn && checkOut
        ? {
            bookings: {
              none: {
                status: { in: BLOCKING_STATUSES },
                checkIn: { lt: checkOut },
                checkOut: { gt: checkIn },
              },
            },
          }
        : {}),
    };

    const [items, total] = await prisma.$transaction([
      prisma.room.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { pricePerNight: "asc" },
        include: {
          images: { where: { isCover: true }, take: 1 },
          hotel: { select: { id: true, name: true, city: true, slug: true } },
        },
      }),
      prisma.room.count({ where }),
    ]);

    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  },

  async getById(id) {
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        amenities: { include: { amenity: true } },
        hotel: true,
      },
    });
    if (!room) throw new ApiError(404, "Room not found");
    return room;
  },

  async create(data) {
    const { amenityIds, ...rest } = data;
    return prisma.room.create({
      data: {
        ...rest,
        ...(amenityIds?.length
          ? { amenities: { create: amenityIds.map((amenityId) => ({ amenityId })) } }
          : {}),
      },
    });
  },

  async update(id, data) {
    const { amenityIds, ...rest } = data;
    await this.getById(id);

    return prisma.room.update({
      where: { id },
      data: {
        ...rest,
        ...(amenityIds
          ? { amenities: { deleteMany: {}, create: amenityIds.map((amenityId) => ({ amenityId })) } }
          : {}),
      },
    });
  },

  async remove(id) {
    await this.getById(id);
    await prisma.room.delete({ where: { id } });
  },
};
