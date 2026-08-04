import { prisma } from "../config/prisma.js";

const monthsAgo = (n) => {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const reportService = {
  /**
   * One combined payload for the admin dashboard landing page, rather than
   * six separate round trips — the whole overview renders from one call.
   */
  async overview() {
    const since6mo = monthsAgo(6);
    const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      succeededPayments,
      bookingsLast30d,
      totalRooms,
      occupiedRooms,
      topRoomBookings,
      newGuestsLast6mo,
      paymentsByProvider,
      totalHotels,
      totalUsers,
    ] = await Promise.all([
      prisma.payment.findMany({
        where: { status: "SUCCEEDED", paidAt: { gte: since6mo } },
        select: { amount: true, paidAt: true },
      }),
      prisma.booking.findMany({
        where: { createdAt: { gte: since30d } },
        select: { createdAt: true },
      }),
      prisma.room.count(),
      prisma.room.count({ where: { status: { in: ["OCCUPIED", "RESERVED"] } } }),
      prisma.booking.groupBy({
        by: ["roomId"],
        where: { status: { in: ["CONFIRMED", "CHECKED_IN", "CHECKED_OUT"] } },
        _count: { roomId: true },
        orderBy: { _count: { roomId: "desc" } },
        take: 5,
      }),
      prisma.user.findMany({
        where: { role: "GUEST", createdAt: { gte: since6mo } },
        select: { createdAt: true },
      }),
      prisma.payment.groupBy({
        by: ["provider", "status"],
        _sum: { amount: true },
        _count: { _all: true },
      }),
      prisma.hotel.count(),
      prisma.user.count(),
    ]);

    // --- Monthly revenue, last 6 months, zero-filled ---
    const revenueByMonth = {};
    for (let i = 5; i >= 0; i--) {
      const key = monthsAgo(i).toISOString().slice(0, 7); // "YYYY-MM"
      revenueByMonth[key] = 0;
    }
    for (const p of succeededPayments) {
      const key = p.paidAt.toISOString().slice(0, 7);
      if (key in revenueByMonth) revenueByMonth[key] += Number(p.amount);
    }

    // --- Daily bookings, last 30 days, zero-filled ---
    const bookingsByDay = {};
    for (let i = 29; i >= 0; i--) {
      const key = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      bookingsByDay[key] = 0;
    }
    for (const b of bookingsLast30d) {
      const key = b.createdAt.toISOString().slice(0, 10);
      if (key in bookingsByDay) bookingsByDay[key] += 1;
    }

    // --- Customer growth, last 6 months, zero-filled ---
    const customerGrowthByMonth = {};
    for (let i = 5; i >= 0; i--) {
      const key = monthsAgo(i).toISOString().slice(0, 7);
      customerGrowthByMonth[key] = 0;
    }
    for (const u of newGuestsLast6mo) {
      const key = u.createdAt.toISOString().slice(0, 7);
      if (key in customerGrowthByMonth) customerGrowthByMonth[key] += 1;
    }

    // --- Most popular rooms: attach room/hotel names to the groupBy result ---
    const roomIds = topRoomBookings.map((r) => r.roomId);
    const rooms = await prisma.room.findMany({
      where: { id: { in: roomIds } },
      include: { hotel: { select: { name: true } } },
    });
    const popularRooms = topRoomBookings.map((r) => {
      const room = rooms.find((rm) => rm.id === r.roomId);
      return {
        roomId: r.roomId,
        bookingsCount: r._count.roomId,
        roomNumber: room?.roomNumber,
        roomType: room?.roomType,
        hotelName: room?.hotel?.name,
      };
    });

    return {
      totals: { hotels: totalHotels, rooms: totalRooms, users: totalUsers },
      occupancyRate: totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0,
      revenueByMonth: Object.entries(revenueByMonth).map(([month, total]) => ({ month, total })),
      bookingsByDay: Object.entries(bookingsByDay).map(([day, count]) => ({ day, count })),
      customerGrowthByMonth: Object.entries(customerGrowthByMonth).map(([month, count]) => ({
        month,
        count,
      })),
      popularRooms,
      paymentStats: paymentsByProvider.map((p) => ({
        provider: p.provider,
        status: p.status,
        count: p._count._all,
        total: Number(p._sum.amount || 0),
      })),
    };
  },
};
