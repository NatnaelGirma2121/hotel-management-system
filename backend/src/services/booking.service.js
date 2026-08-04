import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { sendBookingConfirmationEmail, sendBookingCancellationEmail } from "../utils/email.js";

const BLOCKING_STATUSES = ["PENDING", "CONFIRMED", "CHECKED_IN"];
const nightsBetween = (checkIn, checkOut) =>
  Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));

export const bookingService = {
  /**
   * Creates a booking with race-safe overlap prevention.
   *
   * Two concurrent requests for the same room/dates must not both succeed.
   * Prisma/Postgres has no native date-range exclusion constraint reachable
   * from the schema, so this runs the read-conflicts-then-write inside a
   * SERIALIZABLE transaction: Postgres itself will abort one of the two
   * transactions with a serialization failure if they conflict, and we
   * surface that as a normal 409 rather than a 500.
   */
  async create(userId, { roomId, checkIn, checkOut, guestsCount, specialRequests }) {
    try {
      const booking = await prisma.$transaction(
        async (tx) => {
          const room = await tx.room.findUnique({ where: { id: roomId } });
          if (!room) throw new ApiError(404, "Room not found");
          if (guestsCount > room.capacity) {
            throw new ApiError(400, `This room sleeps up to ${room.capacity} guests`);
          }

          const conflict = await tx.booking.findFirst({
            where: {
              roomId,
              status: { in: BLOCKING_STATUSES },
              checkIn: { lt: checkOut },
              checkOut: { gt: checkIn },
            },
          });
          if (conflict) {
            throw new ApiError(409, "This room is not available for the selected dates");
          }

          const nights = nightsBetween(checkIn, checkOut);
          const totalPrice = Number(room.pricePerNight) * nights;

          return tx.booking.create({
            data: {
              userId,
              roomId,
              checkIn,
              checkOut,
              guestsCount,
              specialRequests,
              totalPrice,
              status: "PENDING", // becomes CONFIRMED once payment succeeds (module 8)
            },
            include: { room: { include: { hotel: true } } },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      );

      return booking;
    } catch (err) {
      // Postgres serialization failures surface as error code 40001.
      if (err.code === "P2034" || err.meta?.code === "40001") {
        throw new ApiError(409, "This room was just booked by someone else. Please try different dates.");
      }
      throw err;
    }
  },

  async getById(id, requester) {
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        room: { include: { hotel: true, images: true } },
        payments: true,
        invoice: true,
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    if (!booking) throw new ApiError(404, "Booking not found");

    // Guests may only view their own bookings; staff can view any.
    const isOwner = booking.userId === requester.id;
    const isStaff = ["ADMIN", "MANAGER", "RECEPTIONIST"].includes(requester.role);
    if (!isOwner && !isStaff) throw new ApiError(403, "You do not have access to this booking");

    return booking;
  },

  async listMine(userId, { status, page, limit }) {
    const where = { userId, ...(status ? { status } : {}) };
    const [items, total] = await prisma.$transaction([
      prisma.booking.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: { room: { include: { hotel: true, images: { take: 1 } } } },
      }),
      prisma.booking.count({ where }),
    ]);
    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  },

  // Staff-facing: list all bookings, optionally filtered by status.
  async listAll({ status, page, limit }) {
    const where = { ...(status ? { status } : {}) };
    const [items, total] = await prisma.$transaction([
      prisma.booking.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          room: { include: { hotel: true } },
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.booking.count({ where }),
    ]);
    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  },

  async cancel(id, requester, reason) {
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { user: true },
    });
    if (!booking) throw new ApiError(404, "Booking not found");

    const isOwner = booking.userId === requester.id;
    const isStaff = ["ADMIN", "MANAGER", "RECEPTIONIST"].includes(requester.role);
    if (!isOwner && !isStaff) throw new ApiError(403, "You do not have access to this booking");

    if (["CANCELLED", "CHECKED_OUT"].includes(booking.status)) {
      throw new ApiError(400, `Booking is already ${booking.status.toLowerCase()}`);
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: "CANCELLED", cancelledAt: new Date(), cancelReason: reason },
    });

    await sendBookingCancellationEmail(booking.user.email, updated).catch(() => {});
    return updated;
  },

  // Staff-only status transitions: CONFIRMED (post-payment, also set by
  // module 8's payment webhook) → CHECKED_IN → CHECKED_OUT, or NO_SHOW.
  async updateStatus(id, status) {
    const booking = await prisma.booking.findUnique({ where: { id }, include: { user: true } });
    if (!booking) throw new ApiError(404, "Booking not found");

    const updated = await prisma.booking.update({ where: { id }, data: { status } });

    if (status === "CONFIRMED") {
      await sendBookingConfirmationEmail(booking.user.email, updated).catch(() => {});
    }
    return updated;
  },
};
