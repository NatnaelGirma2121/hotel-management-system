import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";

export const reviewService = {
  async create(userId, { hotelId, bookingId, rating, comment }) {
    if (bookingId) {
      const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
      if (!booking || booking.userId !== userId) {
        throw new ApiError(403, "That booking doesn't belong to you");
      }
      if (booking.status !== "CHECKED_OUT") {
        throw new ApiError(400, "You can only review a stay after checking out");
      }
    }

    // New reviews start PENDING — they only appear publicly once approved
    // (see hotelService.getById, which filters to status: APPROVED).
    return prisma.review.create({
      data: { userId, hotelId, bookingId, rating, comment, status: "PENDING" },
    });
  },

  async listForModeration({ status, page, limit }) {
    const where = { ...(status ? { status } : {}) };
    const [items, total] = await prisma.$transaction([
      prisma.review.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { firstName: true, lastName: true, email: true } },
          hotel: { select: { name: true } },
        },
      }),
      prisma.review.count({ where }),
    ]);
    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  },

  async moderate(id, status) {
    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) throw new ApiError(404, "Review not found");
    return prisma.review.update({ where: { id }, data: { status } });
  },

  async remove(id) {
    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) throw new ApiError(404, "Review not found");
    await prisma.review.delete({ where: { id } });
  },
};
